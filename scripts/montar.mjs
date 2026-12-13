/** Só é necessário ao editar o modelo, CSS ou JS. As notícias são independentes. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const docs = path => new URL('../docs/'+path,import.meta.url);
const read = url => readFileSync(url,'utf8').replace(/\r\n?/g,'\n');
const js = names => names.split(' ').map(name=>read(docs('assets/js/'+name+'.js')).replace(/^export \{.*$/m,'')).join('\n;\n');
const script = code => {
  if(/<\/script/i.test(code)) throw new Error('Fechamento HTML em script');
  return '<script>'+code+'</script>';
};
const hash = code => "'sha256-"+createHash('sha256').update(code).digest('base64')+"'";
const startup = js('partida config');
const portal = js('edicao api favorites sync app pwa');
const css = read(docs('assets/css/main.css')).replaceAll('../fonts/','assets/fonts/');
const template = read(new URL('modelo.html',import.meta.url));
const html = template
  .replace("script-src 'self';",()=> "script-src 'self' "+hash(startup)+' '+hash(portal)+';')
  .replace('<!-- PARTIDA -->',()=>script(startup))
  .replace(/<link rel="stylesheet".*>/,()=>'<style>'+css+'</style>')
  .replace('<!-- PORTAL -->',()=>script(portal));
writeFileSync(docs('index.html'),html);
console.log('HTML pronto com a interface e as regras de segurança.');
