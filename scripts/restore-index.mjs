import { readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

const sourceParts = [
  'game.br.00',
  'game.br.01',
  'game.br.02',
  'game.br.03',
  'game.br.04',
  'game.br.05',
  'game.br.06a',
  'game.br.06b',
  'game.br.06c0',
  'game.br.06c1',
];

const encoded = sourceParts
  .map(name => readFileSync(new URL(`../source/${name}`, import.meta.url), 'utf8').trim())
  .join('');

if (encoded.length !== 41360 || encoded.length % 4 !== 0) {
  throw new Error(`Incomplete compressed source: ${encoded.length} base64 characters.`);
}

const html = brotliDecompressSync(Buffer.from(encoded, 'base64'), { maxOutputLength: 300_000 }).toString('utf8');
if (Buffer.byteLength(html, 'utf8') !== 125686 ||
    !html.toLowerCase().includes('<html') ||
    !html.includes('GAL RUSH') ||
    !html.trimEnd().endsWith('</html>')) {
  throw new Error('The reconstructed GAL RUSH HTML failed the integrity check.');
}

let fixedHtml = html.replaceAll('./icons/icon-192.png', './icons/icon.svg');
const walletMarker = "function saveWallet(){try{localStorage.setItem(WALLET_KEY,JSON.stringify(wallet))}catch{}}";
const walletBridge = `
window.GALRUSH_EXTENSION_API = {
  getWallet(){ return { coins: Number(wallet.coins)||0, ownedCosmetics: [...(wallet.ownedCosmetics||[])], equippedCosmetics: {...(wallet.equippedCosmetics||{})} }; },
  getProfile(){ return { name: profile.name||'Игрок', avatar: profile.avatar||'♟', xp: Number(profile.xp)||0, rating: Number(profile.rating)||500, stats: {...(profile.stats||{})} }; },
  spendCoins(amount){
    const value = Math.floor(Number(amount));
    if (!Number.isFinite(value) || value <= 0 || Number(wallet.coins||0) < value) return false;
    wallet.coins -= value;
    saveWallet();
    const balance = String(wallet.coins);
    for (const id of ['coinBalance','walletBalance']) { const node=document.getElementById(id); if(node) node.textContent=balance; }
    return true;
  }
};`;
if (!fixedHtml.includes(walletMarker)) throw new Error('GAL RUSH wallet integration point was not found.');
fixedHtml = fixedHtml.replace(walletMarker, walletMarker + walletBridge);
const expansionTag = '<script src="./gal-rush-expansion.js" defer></script>';
const mainMenuTag = '<script src="./gal-rush-main-menu.js" defer></script>';
const stage2Tag = '<script src="./gal-rush-stage2.js" defer></script>';
if (!fixedHtml.includes(expansionTag)) fixedHtml = fixedHtml.replace('</body>', expansionTag + mainMenuTag + stage2Tag + '</body>');
else if (!fixedHtml.includes(stage2Tag)) fixedHtml = fixedHtml.replace('</body>', stage2Tag + '</body>');
writeFileSync(new URL('../index.html', import.meta.url), fixedHtml, 'utf8');
console.log(`Restored GAL RUSH index.html (${Buffer.byteLength(fixedHtml)} bytes) from ${sourceParts.length} verified chunks.`);
