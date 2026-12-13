/** As matérias de futebol continuam no RSS, sem chamadas ao provedor de placares. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync,readFileSync,writeFileSync,existsSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tmp=mkdtempSync(join(tmpdir(),'temnews-futebol-'));
const url='https://exemplo.invalid/feed';
try {
  writeFileSync(join(tmp,'fontes.json'),JSON.stringify([{id:'futebol',name:'Caderno de futebol',url,category:'futebol'}]));
  const rss='<rss><channel><item><title>Clube de futebol anuncia o novo treinador para a temporada</title><link>https://exemplo.invalid/esporte</link><description>O treinador chegou ao clube.</description><pubDate>'+new Date().toUTCString()+'</pubDate></item></channel></rss>';
  const hook=`globalThis.fetch=async url=>{
    console.log("CONSULTA",String(url));
    return new Response(${JSON.stringify(rss)},{headers:{'Content-Type':'application/rss+xml'}});
  };`;
  const result=spawnSync(process.execPath,['--import','data:text/javascript;base64,'+Buffer.from(hook).toString('base64'),fileURLToPath(new URL('../scripts/atualizar.mjs',import.meta.url))],{
    encoding:'utf8',
    env:{...process.env, DATA_DIR:tmp,FONTES_FILE:join(tmp,'fontes.json'),GEMINI_API_KEY:'',OPENAI_API_KEY:'',API_FOOTBALL_KEY:'apenas-teste'}
  });
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(result.stdout.split('\n').filter(line=>line.startsWith('CONSULTA ')),['CONSULTA '+url]);
  const news=JSON.parse(readFileSync(join(tmp,'news.json'),'utf8'));
  assert.equal(news.itens[0].category,'futebol');
  assert.ok(existsSync(join(tmp,'capa.json')));
  assert.ok(!existsSync(join(tmp,'jogos.json')) && !existsSync(join(tmp,'escudos')));
  console.log('  ok   O coletor mantém as notícias de futebol e a capa sem consultar placares.');
} finally {
  rmSync(tmp,{recursive:true,force:true});
}
