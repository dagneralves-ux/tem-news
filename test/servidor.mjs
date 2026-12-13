/** Prévia local. Uso: node test/servidor.mjs [pasta] [porta] */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(process.argv[2] || fileURLToPath(new URL('../docs/', import.meta.url)));
const port = Number(process.argv[3] || 8790);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css',
  '.json':'application/json','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain'};
http.createServer(async (req,res)=>{
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = join(root,path);
    if (!file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
    const ext = extname(file);
    const {size,mtimeMs} = await stat(file);
    const compress = /\.(html|js|css|json|svg|txt)$/.test(path) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    const etag = `W/"${size}-${mtimeMs}"`;
    res.setHeader('Content-Type',types[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control',/^\/(assets|icons|data\/fotos)\//.test(path)?'public,max-age=3600':'no-cache');
    res.setHeader('Vary','Accept-Encoding');
    res.setHeader('ETag',etag);
    if(req.headers['if-none-match'] === etag) { res.writeHead(304); return res.end(); }
    const body = await readFile(file);
    if(compress)res.setHeader('Content-Encoding','gzip');
    res.end(compress ? gzipSync(body) : body);
  } catch { res.writeHead(404); res.end('Não encontrado'); }
}).listen(port, '0.0.0.0', () => console.log(`Tem News em http://localhost:${port}`));
