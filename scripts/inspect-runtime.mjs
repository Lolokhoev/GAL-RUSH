import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
const names=['game.br.00','game.br.01','game.br.02','game.br.03','game.br.04','game.br.05','game.br.06a','game.br.06b','game.br.06c0','game.br.06c1'];
const encoded=names.map(n=>readFileSync(new URL('../source/'+n,import.meta.url),'utf8').trim()).join('');
const html=brotliDecompressSync(Buffer.from(encoded,'base64')).toString('utf8');
const terms=['function saveWallet','const modeBtn=','function resetGame','function clearOnline','function openModeModal','function selectMode','function updateHud','function cpuTurn'];
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
console.log('RUNTIME SCRIPT-SCOPE MAP');
for(const term of terms){
 const i=html.indexOf(term);
 const si=scripts.findIndex(m=>i>=m.index&&i<m.index+m[0].length);
 console.log(term+' => source='+i+', inlineScriptIndex='+si);
}
console.log('script count='+scripts.length);
