import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
const parts=['game.br.00','game.br.01','game.br.02','game.br.03','game.br.04','game.br.05','game.br.06a','game.br.06b','game.br.06c0','game.br.06c1'];
const html=brotliDecompressSync(Buffer.from(parts.map(x=>readFileSync(new URL('../source/'+x,import.meta.url),'utf8').trim()).join(''),'base64')).toString('utf8');
for(const id of ['modeModal','profileModal','economyModal','helpModal','modeBtn','profileButton','walletButton','resetBtn','difficulty','gameMode','startGame','createRoom','joinRoom']){
 const p=html.indexOf('id="'+id+'"'); if(p>=0)console.log('\n===ID '+id+'===\n'+html.slice(Math.max(0,p-450),Math.min(html.length,p+2800)).replace(/\\s+/g,' '));
}
for(const term of ['function openMode','function startGame','function setMode','function resetGame','function beginGame','modeBtn.addEventListener','function openEconomy','function openProfile']){
 const p=html.indexOf(term);if(p>=0)console.log('\n===JS '+term+'===\n'+html.slice(p,p+2200).replace(/\\s+/g,' '));
}

// Trigger UI inspection.

for(const marker of ['<body','<header','class="app"','id="modeModal"','id="modeBtn"','id="coinBalance"']) {
 const p=html.indexOf(marker);
 if(p>=0)console.log('***MARKER '+marker+'***\\n'+html.slice(Math.max(0,p-150),Math.min(html.length,p+6500)).replace(/\\s+/g,' '));
}

// Inspect main screen entry points.
