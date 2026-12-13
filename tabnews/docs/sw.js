/* Cache isolado por repositório. A rede continua sendo a referência para notícias e placares. */
const scope = new URL(self.registration.scope);
const prefix = 'temnews:' + scope.pathname + ':';
const version = prefix + '41';
const photos = prefix + 'fotos';
const absolute = path => new URL(path,scope).href;
const core = [
  './','manifest.json','assets/css/main.css?v=41','assets/fonts/onest.woff2',
  ...['config','api','favorites','sync','app','pwa'].map(js => 'assets/js/'+js+'.js?v=41'),
  'icons/simbolo.svg','icons/favicon-64.png?v=41','icons/icon-192.png','icons/apple-touch-icon.png?v=41'
].map(absolute);

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const cache=await caches.open(version);
    await cache.addAll(core);
    // Garante a primeira abertura offline mesmo antes da segunda visita.
    await Promise.allSettled(['data/news.json','data/jogos.json','data/status.json'].map(async path=>{
      const request=new Request(absolute(path));
      const response=await fetch(request);
      if (response.ok && (await response.clone().json())) await cache.put(request,response);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for (const k of await caches.keys()) {
      if ((k.startsWith(prefix) && k!==version && k!==photos) || k==='temnews-v20-clima') await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
async function cacheFirst(req,isPhoto) {
  const cache=await caches.open(isPhoto ? photos : version);
  const found=await cache.match(req);
  if (found)return found;
  const response=await fetch(req);
  if (response.ok) {
    try {
      await cache.put(req,response.clone());
      if(isPhoto) {
        const keys=await cache.keys();
        if(keys.length>48)await Promise.all(keys.slice(0,keys.length-48).map(k=>cache.delete(k)));
      }
    } catch { /* A leitura não depende de espaço livre para gravar no cache. */ }
  }
  return response;
}
async function live(req,isPage) {
  const cache=await caches.open(version);
  const key=isPage ? absolute('./') : req;
  try {
    const response=await fetch(req,{cache:'no-cache',signal:AbortSignal.timeout(7000)});
    if(response.ok) {
      if(!isPage) {
        const data=await response.clone().json();
        if(req.url.endsWith('/news.json') && !Array.isArray(data.itens))throw new Error('Dados inválidos');
      }
      try { await cache.put(key,response.clone()); } catch {}
    } else if(response.status>=500) throw new Error('Servidor indisponível');
    return response;
  } catch {
    const saved=await cache.match(key);
    if(!saved)return Response.error();
    if(isPage)return saved;
    return new Response(saved.body,{headers:{'Content-Type':'application/json','X-TemNews-Cache':'offline'}});
  }
}
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET' || !req.url.startsWith(scope.href))return;
  const path=new URL(req.url).pathname.slice(scope.pathname.length);
  const isPage=req.mode==='navigate' && (!path||path==='index.html');
  if(isPage || /^data\/(news|jogos|status)\.json$/.test(path)) e.respondWith(live(req,isPage));
  else if(core.includes(req.url)) e.respondWith(cacheFirst(req,false));
  else if(/^(assets\/media|data\/(escudos|fotos))\//.test(path)) e.respondWith(cacheFirst(req,true));
});
