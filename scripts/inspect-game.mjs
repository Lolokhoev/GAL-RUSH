import { readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

const sourceParts = [
  'game.br.00','game.br.01','game.br.02','game.br.03','game.br.04',
  'game.br.05','game.br.06a','game.br.06b','game.br.06c0','game.br.06c1'
];
const encoded = sourceParts.map(name => readFileSync(new URL('../source/' + name, import.meta.url), 'utf8').trim()).join('');
const html = brotliDecompressSync(Buffer.from(encoded, 'base64')).toString('utf8');
writeFileSync(new URL('../index.html', import.meta.url), html.replaceAll('./icons/icon-192.png','./icons/icon.svg'));
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
console.log('IDS', ids.join(' | '));
for (const term of ['localStorage','GAL COINS','coins','balance','магазин','shop','mission','settings','rewarded','sound','theme','function ','const state','let state']) {
 const hits=[]; let p=0; while ((p=html.toLowerCase().indexOf(term.toLowerCase(),p))!==-1) { hits.push(html.slice(Math.max(0,p-130),Math.min(html.length,p+250)).replace(/\s+/g,' ')); p+=term.length; if(hits.length>=12) break; }
 console.log('\nTERM',term,'COUNT_SAMPLE',hits.length); for(const h of hits) console.log(h);
}

// Trigger inspection run.

for (const term of ['const COSMETIC_ITEMS','function renderEconomy','function renderProfile','function renderQuests','function setEconomyTab','function saveWallet','function saveProfile','id="walletModal"','id="profileModal"','id="economyModal"','id="soundBtn"','id="themeGrid"','data-shop-category']) {
 const p=html.indexOf(term); console.log('DETAIL',term,p, p>=0 ? html.slice(Math.max(0,p-100),Math.min(html.length,p+3200)).replace(/\\s+/g,' ') : 'NOT_FOUND');
}

// Trigger detailed inspection.

const itemBlock=html.match(/const COSMETIC_ITEMS\s*=\s*\[([\s\S]*?)\];/);
if(itemBlock){
 const items=[...itemBlock[1].matchAll(/\{[^{}]*\}/g)].map(m=>{
  const o=m[0], out={};
  for(const key of ['id','category','name','price','description','type','color','hue','sat']) {
   const q=o.match(new RegExp(key+\":[^,}]+"));
   if(q) out[key]=q[0].slice(key.length+1).trim();
  }
  return out;
 });
 console.log('ITEMS_COMPACT',JSON.stringify(items));
}else console.log('ITEMS_COMPACT_NOT_FOUND');
for(const term of ['function renderEconomy','function renderProfile','function setEconomyTab','function renderProfileModal','function renderWallet']) {
 const p=html.indexOf(term); if(p>=0)console.log('FUNCTION_SOURCE',term,html.slice(p,p+1200).replace(/\s+/g,' '));
}

// Trigger catalog extraction.

// Retry catalog inspection.
