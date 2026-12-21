import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
const names=['game.br.00','game.br.01','game.br.02','game.br.03','game.br.04','game.br.05','game.br.06a','game.br.06b','game.br.06c0','game.br.06c1'];
const encoded=names.map(n=>readFileSync(new URL('../source/'+n,import.meta.url),'utf8').trim()).join('');
const html=brotliDecompressSync(Buffer.from(encoded,'base64')).toString('utf8');
for(const term of ['modeBtn','mode-option','data-mode','startBtn','gameMode','function startGame','function newGame']){
 let pos=-1,count=0;
 console.log('\n### '+term);
 while((pos=html.indexOf(term,pos+1))>=0&&count<16){
  console.log('--- '+pos+' ---\n'+html.slice(Math.max(0,pos-260),Math.min(html.length,pos+420)).replace(/\s+/g,' '));
  count++;
 }
}