/* O HTML contém todos os scripts e o estilo. A capa muda sem reinstalar o app. */
const scope = new URL(self.registration.scope);
const prefix = 'temnews:' + scope.pathname + ':';
const version = prefix + '42';
const timeLimit=ms=>typeof AbortSignal!=='undefined' && AbortSignal.timeout?AbortSignal.timeout(ms):undefined;
const photos = prefix + 'fotos';
const absolute = path => new URL(path,scope).href;
const documents = /^data\/(capa|news|jogos|status)\.json$/;
const assets = new Set(['assets/fonts/onest.woff2','icons/simbolo.svg','icons/favicon-64.png',
  'icons/icon-192.png','icons/apple-touch-icon.png','manifest.json']);

async function keep(cache,key,res,path) {
  if(!res.ok || res.status!==200) return;
  try {
    const copy=res.clone();
    if(documents.test(path)) {
      const data=await copy.json();
      if(path==='data/news.json' && !Array.isArray(data?.itens))return;
      if(path==='data/capa.json' && !data?.home?.featured?.length)return;
    } else if(path==='' && !(await copy.text()).includes('id="mainContent"')) return;
    await cache.put(key,res);
  } catch { /* Se faltar espaço, a navegação online continua. */ }
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    // As requisições já feitas pelo navegador podem ser aproveitadas aqui.
    await Promise.allSettled(['','data/capa.json','assets/fonts/onest.woff2','icons/simbolo.svg'].map(async path=>{
      const url=absolute(path);
      const res=await fetch(url,{cache:path?'force-cache':'no-cache',signal:timeLimit(5500)});
      await keep(cache,url,res,path);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    if(await cache.match(absolute(''))) {
      for(const key of await caches.keys()) {
        if(key.startsWith(prefix) && key!==version && key!==photos)await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});
async function fromCache(event,isPhoto) {
  const req=event.request;
  const cache=await caches.open(isPhoto?photos:version);
  const found=await cache.match(req);
  if(found)return found;
  const response=await fetch(req);
  if(response.ok) {
    const copy=response.clone();
    event.waitUntil((async()=>{
      try {
        await cache.put(req,copy);
        if(isPhoto) {
          const keys=await cache.keys();
          await Promise.all(keys.slice(0,Math.max(0,keys.length-48)).map(k=>cache.delete(k)));
        }
      } catch {}
    })());
  }
  return response;
}
async function page(event) {
  const key=absolute('');
  const cache=await caches.open(version);
  const saved=await cache.match(key);
  const incoming=fetch(event.request,{cache:'no-cache', signal:timeLimit(8500)});
  const update=incoming.then(res=>keep(cache,key,res.clone(),'')).catch(()=>{});
  event.waitUntil(update);
  if(saved && event.request.cache!=='reload')return saved;
  return incoming.catch(err=>{if(saved)return saved;throw err;});
}
async function live(event,path) {
  const req=event.request;
  const key=absolute(path);
  const online=fetch(req,{cache:'no-cache',signal:timeLimit(path==='data/capa.json'?3500:7500)});
  const opened=caches.open(version);
  try {
    const response=await online;
    if(!response.ok)throw new Error('Falha na atualização');
    const copy=response.clone();
    event.waitUntil(opened.then(cache=>keep(cache,key,copy,path)).catch(()=>{}));
    return response;
  } catch {
    const saved=await (await opened).match(key);
    if(saved) return new Response(saved.body,{headers:{'Content-Type':'application/json','X-TemNews-Cache':'offline'}});
    return online;
  }
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET' || !req.url.startsWith(scope.href))return;
  const path=new URL(req.url).pathname.slice(scope.pathname.length);
  if(req.mode==='navigate' && (!path||path==='index.html'))event.respondWith(page(event));
  else if(documents.test(path))event.respondWith(live(event,path));
  else if(assets.has(path))event.respondWith(fromCache(event,false));
  else if(/^(assets\/media|data\/(escudos|fotos))\//.test(path))event.respondWith(fromCache(event,true));
});
