/** Otimização opcional para a capa. O portal continua aceitando o JSON sem miniaturas. */
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = process.env.DATA_DIR || fileURLToPath(new URL('../docs/data/', import.meta.url));
const file = join(dir, 'news.json');
const target = join(dir, 'fotos');
const news = JSON.parse(await readFile(file, 'utf8'));
await mkdir(target, {recursive:true});
const previous = new Set(await readdir(target));
const keep = new Set();
const domains = new Set([
  'static.gazetaesportiva.com','tl.ctcdn.com.br','admin.cnnbrasil.com.br','s2-g1.glbimg.com',
  'trivela.com.br','images.metroimg.com','www.estadao.com.br','www.cartacapital.com.br',
  'www.moneytimes.com.br','www.mundoconectado.com.br','ichef.bbci.co.uk','media.gazetadopovo.com.br',
  'www.camara.leg.br','files.tecnoblog.net','blog.github.com','nucleo.jor.br','i.ytimg.com',
  'blog.developer.adobe.com','www.infomoney.com.br','www.poder360.com.br','static.poder360.com.br'
]);
async function photo(src, size) {
  const url = new URL(src);
  if (url.protocol !== 'https:' || !domains.has(url.hostname) || url.port || url.username || url.password) return;
  if (url.hostname === 'admin.cnnbrasil.com.br' && url.searchParams.has('w')) url.searchParams.set('w', size);
  const response = await fetch(url, {redirect:'error',signal:AbortSignal.timeout(8500)});
  if (!response.ok || !response.body) return;
  let bytes = 0;
  const chunks = [];
  for await (const chunk of response.body) {
    if ((bytes += chunk.byteLength) > 6000000) return;
    chunks.push(chunk);
  }
  const input = Buffer.concat(chunks);
  // Só aceite JPEG, PNG e WebP. Não entregue arquivos originais do feed ao navegador.
  if (!(input.readUInt16BE(0) === 0xffd8 || input.readUInt32BE(0) === 0x89504e47 ||
       (input.toString('ascii',0,4) === 'RIFF' && input.toString('ascii',8,12) === 'WEBP'))) return;
  const image = sharp(input,{limitInputPixels:24e6});
  const {width,height} = await image.metadata();
  if (width < 160 || height < 88 || width/height > 3.5) return;
  return image.rotate().resize(size, Math.round(size*.85), {fit:'inside',withoutEnlargement:true})
    .webp({quality:size > 600 ? 76 : 69}).toBuffer();
}

// Reutiliza a mesma miniatura enquanto a matéria está no feed. Só otimiza as primeiras de cada editoria.
const counts = {};
const queue = [];
for (const item of news.itens) {
  if (!/^[0-9a-f]{16}$/.test(item.id) || !item.image || /\.svg|logo-agenciabrasil/i.test(item.image)) continue;
  const name = item.id + '.webp';
  const pos = counts[item.category] = (counts[item.category] || 0) + 1;
  if (previous.has(name) && item.thumb) { keep.add(name); continue; }
  delete item.thumb;
  if (pos > 7 && !(pos <= 14 && item.importance !== 'medium')) continue;
  const width = item.importance !== 'medium' && pos < 8 ? 1024 : 480;
  queue.push(async () => {
    try {
      const data = await photo(item.image, width);
      if (!data) return;
      await writeFile(join(target,name),data);
      item.thumb = width;
      keep.add(name);
    } catch { /* a matéria segue disponível pela imagem da fonte ou pela arte da editoria */ }
  });
}
await Promise.all(Array.from({length:4},async () => { while(queue.length) await queue.shift()(); }));
await writeFile(file, JSON.stringify(news));
for (const name of previous) {
  if (/^[a-f0-9]{16}\.webp$/.test(name) && !keep.has(name)) await unlink(join(target,name));
}
console.log('[Capa] ' + keep.size + ' imagens otimizadas.');
