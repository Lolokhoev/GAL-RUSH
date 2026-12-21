import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
const names=['game.br.00','game.br.01','game.br.02','game.br.03','game.br.04','game.br.05','game.br.06a','game.br.06b','game.br.06c0','game.br.06c1'];
const encoded=names.map(n=>readFileSync(new URL('../source/'+n,import.meta.url),'utf8').trim()).join('');
const html=brotliDecompressSync(Buffer.from(encoded,'base64')).toString('utf8');
for(const term of ['function openModeModal','function selectMode','function resetGame','function closeModal','function cpuTurn','function startRound','modeBtn.addEventListener','function pauseGame','modeModal.classList','modeModal.classList.add','modeModal.classList.remove']){
 const pos=html.indexOf(term);
 console.log('\n### '+term+' @ '+pos);
 if(pos>=0)console.log(html.slice(Math.max(0,pos-250),Math.min(html.length,pos+1700)).replace(/\s+/g,' '));
}