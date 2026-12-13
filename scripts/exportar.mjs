/**
 * Exportação opcional. Cria uma edição local que abre com dois cliques, sem servidor.
 * Uso: node scripts/exportar.mjs TemNews.html
 */
import { readFileSync,writeFileSync,existsSync,readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const dest = process.argv[2] || 'TemNews.html';
const file = name=>new URL('../docs/'+name,import.meta.url);
const text = name=>readFileSync(file(name),'utf8');
const asset = (path,type)=>'data:'+type+';base64,'+readFileSync(file(path)).toString('base64');
const data = {};
for (const name of ['news','jogos','status']) {
  const path='data/'+name+'.json';
  if(existsSync(file(path)))data[path]=JSON.parse(text(path));
}
const images = {'assets/media/congresso.webp':asset('assets/media/congresso.webp','image/webp')};
for(const folder of ['fotos','escudos']) {
  const dir='data/'+folder+'/';
  if(!existsSync(file(dir)))continue;
  for(const name of readdirSync(file(dir))) {
    if(!/^[a-f0-9]+\.(webp|png)$/i.test(name))continue;
    if(folder==='escudos'&&!JSON.stringify(data['data/jogos.json']||{}).includes(dir+name))continue;
    images[dir+name]=asset(dir+name,'image/'+name.split('.').pop());
  }
}
const issueDate=new Date(data['data/news.json'].atualizadoEm).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'});
const css=text('assets/css/main.css').replace('../fonts/onest.woff2',asset('assets/fonts/onest.woff2','font/woff2'))+
  '\n[data-action="refresh"]{display:none!important}';
const script = [
  'const snapshot=JSON.parse(document.getElementById("edition").textContent);',
  'async function localResponse(path){return new Response(JSON.stringify(snapshot.data[path]||null),{status:snapshot.data[path]?200:404});}',
  text('assets/js/config.js').replace(/SYNC:\s*\{[^}]*\}/,"SYNC: { url:'', key:'', group:'' }"),
  "const frontPage=()=>false; const previewRequest=Promise.resolve(null);",
  text('assets/js/edicao.js').replace(/^export \{.*$/m,''),
  text('assets/js/api.js').replaceAll("fetch('data/","localResponse('data/"),
  text('assets/js/favorites.js'),
  'const Sync={on:false};',
  text('assets/js/app.js')
    .replace('const src = local ||','const path = local ||')
    .replace('const attr = how', "const src = snapshot.images[path] || ''; const attr = how")
    .replace('const src = safeImage(t.logo);',"const src = snapshot.images[t.logo] || '';")
    .replace('async function weather() {','async function weather() { return;')
    .replace("$('#topDate').textContent=date[0].toUpperCase()+date.slice(1);","$('#topDate').textContent='Edição de "+issueDate+"';")
    .replace('setInterval(autoRefresh,30000);','')
].join('\n').replaceAll('\r\n','\n');
const hash=createHash('sha256').update(script).digest('base64');
const json=JSON.stringify({data,images}).replaceAll('<','\\u003c');
const html=readFileSync(new URL('modelo.html',import.meta.url),'utf8')
  .replace(/<script [^>]*><\/script>|<link rel="(?:manifest|preload|apple-touch-icon)"[^>]*>/g,'')
  .replace(/<meta http-equiv="Content-Security-Policy".*>/,'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; font-src data:; style-src \'unsafe-inline\'; script-src \'sha256-'+hash+'\'; base-uri \'none\'; form-action \'none\'">')
  .replace(/<link rel="stylesheet".*>/,()=>'<style>'+css+'</style>')
  .replaceAll('icons/simbolo.svg',asset('icons/simbolo.svg','image/svg+xml'))
  .replace('icons/favicon-64.png?v=41',asset('icons/favicon-64.png','image/png'))
  .replace(/<p>A coleta é programada.*?<\/p>/,'<p>Esta prévia contém a edição de '+issueDate+'. Abra o portal hospedado para acompanhar as atualizações.</p>')
  .replace('<a href="assets/fonts/OFL.txt">Onest</a>.','Onest.</p><details><summary>Licença da fonte</summary><pre style="white-space:pre-wrap">'+text('assets/fonts/OFL.txt')+'</pre></details><p>')
  .replace('</body>',()=>'<script id="edition" type="application/json">'+json+'</script><script>'+script+'</script></body>');
writeFileSync(dest,html);
console.log('Edição local criada em '+dest);
