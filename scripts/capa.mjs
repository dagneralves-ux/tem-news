// A mesma seleção de manchetes é usada pelo site e pela tarefa do GitHub.
// O JSON compacto tem só as matérias da capa e não altera o arquivo original.
import { readFileSync,writeFileSync,existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { clusterItems,coverStories } from '../docs/assets/js/edicao.js';

export function writeCover(dir) {
  const data = JSON.parse(readFileSync(join(dir,'news.json'),'utf8'));
  if(!Array.isArray(data.itens) || !data.itens.length || !data.atualizadoEm) return;
  const items = data.itens.filter(n=>n && n.id && typeof n.title==='string' && Number.isFinite(Date.parse(n.date)))
    .sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  const home = coverStories(clusterItems(items),data);
  if(!home.featured.length) return;
  // Uma edição idêntica não deve gerar um commit só porque mudou o dia.
  delete home.todayCount;
  const json = JSON.stringify({v:42,categorias:data.categorias,home});
  const output = join(dir,'capa.json');
  if(!existsSync(output) || readFileSync(output,'utf8') !== json) writeFileSync(output,json);
  console.log('[Capa] '+Buffer.byteLength(json)+' bytes para abrir uma edição com '+items.length+' notícias');
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url)
  writeCover(process.env.DATA_DIR || fileURLToPath(new URL('../docs/data/',import.meta.url)));
