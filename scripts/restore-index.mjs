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
fixedHtml = fixedHtml.replaceAll('TACTICAL STRATEGY · 0.8', 'TACTICAL STRATEGY · 1.2');
fixedHtml = fixedHtml.replaceAll('Выбери персонажа и соседнюю клетку', 'Коснись соседней клетки для хода или своей фигуры для подсветки шагов');
fixedHtml = fixedHtml.replaceAll('Выбери ориентацию и коснись клетки для установки.', 'Выбери ориентацию барьера, затем коснись клетки. Путь к финишу должен оставаться открытым.');
fixedHtml = fixedHtml.replaceAll(
  'Выбери своего персонажа, затем соседнюю клетку.<br>Или поставь барьер, чтобы изменить путь соперника.',
  'Коснись соседней клетки для хода. Коснись своей фигуры, чтобы подсветить доступные шаги.<br>Поставь барьер, чтобы изменить маршрут соперника.'
);
fixedHtml = fixedHtml.replace(
  'grantMatchCoins(who);updateTurnUI();if(gameMode',
  "grantMatchCoins(who);updateTurnUI();if(gameMode!=='local')setTimeout(()=>window.GALRUSH_ADS?.showAdBreak?.(),850);if(gameMode"
);

const walletMarker = "function saveWallet(){try{localStorage.setItem(WALLET_KEY,JSON.stringify(wallet))}catch{}}";
const walletBridge = `
let extensionPaused=false, extensionCpuTurnPending=false, extensionAdMuted=false, extensionSoundBeforeAd=false;
window.GALRUSH_EXTENSION_API = {
  getWallet(){ return { coins: Number(wallet.coins)||0, ownedCosmetics: [...(wallet.ownedCosmetics||[])], equippedCosmetics: {...(wallet.equippedCosmetics||{})} }; },
  getProfile(){ return { name: profile.name||'Игрок', avatar: profile.avatar||'♟', xp: Number(profile.xp)||0, rating: Number(profile.rating)||500, stats: {...(profile.stats||{})} }; },
  pauseGame(){
    if(extensionPaused || state!=='playing') return;
    extensionPaused=true;
    extensionCpuTurnPending=(gameMode==='cpu' && turn==='cpu');
    if(extensionCpuTurnPending){clearTimeout(cpuTimer);cpuTimer=0;}
  },
  resumeGame(){
    if(!extensionPaused) return;
    extensionPaused=false;
    const resumeCpu=extensionCpuTurnPending;
    extensionCpuTurnPending=false;
    if(resumeCpu && state==='playing' && gameMode==='cpu' && turn==='cpu'){clearTimeout(cpuTimer);cpuTimer=setTimeout(cpuTurn,520);}
  },
  setAdMuted(muted){
    const shouldMute=!!muted;
    if(shouldMute && !extensionAdMuted){extensionAdMuted=true;extensionSoundBeforeAd=!!soundOn;if(soundOn)soundBtn.click();}
    else if(!shouldMute && extensionAdMuted){extensionAdMuted=false;if(extensionSoundBeforeAd&&!soundOn)soundBtn.click();extensionSoundBeforeAd=false;}
  },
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

const gameMonetizeSdk = `<script>
window.GALRUSH_ADS = {
  enabled: true,
  ready: false,
  showAdBreak() {
    if (typeof sdk === 'undefined' || typeof sdk.showBanner !== 'function') return false;
    try { sdk.showBanner(); return true; }
    catch (error) { console.warn('GAL RUSH ad request failed:', error); return false; }
  }
};
window.SDK_OPTIONS = {
  gameId: 'b6yxm69vp3lwf4nqp81zoa7dhi0mtyyw',
  onEvent: function(event) {
    switch (event && event.name) {
      case 'SDK_READY':
        window.GALRUSH_ADS.ready = true;
        break;
      case 'SDK_GAME_PAUSE':
        window.GALRUSH_EXTENSION_API?.pauseGame?.();
        window.GALRUSH_EXTENSION_API?.setAdMuted?.(true);
        break;
      case 'SDK_GAME_START':
        window.GALRUSH_EXTENSION_API?.setAdMuted?.(false);
        window.GALRUSH_EXTENSION_API?.resumeGame?.();
        break;
    }
  }
};
(function(a, b, c) {
  var d = a.getElementsByTagName(b)[0];
  a.getElementById(c) || (a = a.createElement(b), a.id = c, a.src = 'https://api.gamemonetize.com/sdk.js', d.parentNode.insertBefore(a, d));
})(document, 'script', 'gamemonetize-sdk');
</script>`;
if (!fixedHtml.includes('window.SDK_OPTIONS')) fixedHtml = fixedHtml.replace('</head>', gameMonetizeSdk + '</head>');

const expansionTag = '<script src="./gal-rush-expansion.js" defer></script>';
const mainMenuTag = '<script src="./gal-rush-main-menu.js" defer></script>';
const stage2Tag = '<script src="./gal-rush-stage2.js" defer></script>';
if (!fixedHtml.includes(expansionTag)) fixedHtml = fixedHtml.replace('</body>', expansionTag + mainMenuTag + stage2Tag + '</body>');
else if (!fixedHtml.includes(stage2Tag)) fixedHtml = fixedHtml.replace('</body>', stage2Tag + '</body>');

writeFileSync(new URL('../index.html', import.meta.url), fixedHtml, 'utf8');
console.log(`Restored GAL RUSH index.html (${Buffer.byteLength(fixedHtml)} bytes) from ${sourceParts.length} verified chunks.`);
