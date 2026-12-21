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
const replaceRequired=(before,after,label)=>{if(!fixedHtml.includes(before))throw new Error('GAL RUSH patch target not found: '+label);fixedHtml=fixedHtml.replace(before,after)};
replaceRequired("const THEMES=[","const THEMES=[\n {id:'white',name:'Белая',cost:0,colors:['#f8fafc','#e7edf4','#cbd7e4'],frame:'#566b82',edge:'#536b85',hue:210,sat:16,cellTop:96,cellBottom:87,grid:'#93a7bb',gridLight:'#ffffffaa',finishLight:'#ffffff',finishDark:'#60758b',finishLine:'#ffffff'},\n {id:'black',name:'Чёрная',cost:0,colors:['#17202d','#0d1420','#050a12'],frame:'#1b2b40',edge:'#354b65',hue:215,sat:22,cellTop:45,cellBottom:32,grid:'#536c87',gridLight:'#d4e4f233',finishLight:'#b5c7dc',finishDark:'#18283d',finishLine:'#c9d9ed'},\n {id:'blue',name:'Синяя',cost:0,colors:['#b8ddff','#5b9cda','#234f85'],frame:'#173c68',edge:'#254f7c',hue:211,sat:58,cellTop:82,cellBottom:67,grid:'#27527f',gridLight:'#e6f4ff66',finishLight:'#edf7ff',finishDark:'#1d416c',finishLine:'#d8efff'},","theme catalog");
replaceRequired("function defaultWallet(){return{coins:120,theme:'classic',ownedThemes:['classic'],", "function defaultWallet(){return{coins:120,theme:'white',ownedThemes:['classic','white','black','blue'],", "white default theme");
replaceRequired("theme:THEMES.some(t=>t.id===v.theme)?v.theme:'classic'", "theme:v.theme&&v.theme!=='classic'&&THEMES.some(t=>t.id===v.theme)?v.theme:'white'", "migrate old classic theme to white");
replaceRequired("let round=1,best=readNum('galrush_best'),state='playing'","let infiniteWallsMode=false;let round=1,best=readNum('galrush_best'),state='playing'","infinite mode flag");

replaceRequired("new Set(['classic',...v.ownedThemes.filter(id=>THEMES.some(t=>t.id===id))])]:['classic']","new Set(['classic','white','black','blue',...v.ownedThemes.filter(id=>THEMES.some(t=>t.id===id))])]:['classic','white','black','blue']","wallet migration");
replaceRequired("g.addColorStop(0,`hsl(${th.hue+t*10} ${th.sat}% ${68-t*11}%)`);g.addColorStop(1,`hsl(${th.hue-12+t*9} ${th.sat+2}% ${72-t*12}%)`);poly(q,g,'#263f4c',3.3);","const light=th.cellTop??68,shade=th.cellBottom??72;g.addColorStop(0,'hsl('+(th.hue+t*10)+' '+th.sat+'% '+(light-t*7)+'%)');g.addColorStop(1,'hsl('+(th.hue-12+t*9)+' '+(th.sat+2)+'% '+(shade-t*8)+'%)');poly(q,g,th.grid||'#263f4c',3.3);","dynamic cells");
replaceRequired("poly([{x:board.topL-11,y:board.topY-8},{x:board.topR+11,y:board.topY-8},{x:board.botR+13,y:board.botY+10},{x:board.botL-13,y:board.botY+10}],'#263e49');","poly([{x:board.topL-11,y:board.topY-8},{x:board.topR+11,y:board.topY-8},{x:board.botR+13,y:board.botY+10},{x:board.botL-13,y:board.botY+10}],themeById(wallet.theme).edge||'#263e49');","board edge");
replaceRequired("ctx.strokeStyle='#effff51c';ctx.lineWidth=1.2;","ctx.strokeStyle=th.gridLight||'#effff51c';ctx.lineWidth=1.2;","grid accent");
replaceRequired("i%2===0?'#f5fff0':'#263940'","i%2===0?(themeById(wallet.theme).finishLight||'#f5fff0'):(themeById(wallet.theme).finishDark||'#263940')","finish checker");
replaceRequired("ctx.strokeStyle='#e7ff8b';ctx.lineWidth=6;","ctx.strokeStyle=themeById(wallet.theme).finishLine||'#e7ff8b';ctx.lineWidth=6;","finish glow");
replaceRequired("you={x:2,y:11,walls:MAX_WALLS,moves:0};cpu={x:6,y:11,walls:MAX_WALLS,moves:0};","you={x:2,y:11,walls:infiniteWallsMode?999999:MAX_WALLS,moves:0};cpu={x:6,y:11,walls:infiniteWallsMode?999999:MAX_WALLS,moves:0};","initial infinite barriers");
replaceRequired("chk.cells.forEach(c=>occupied.set(key(c.x,c.y),w.id));actor.walls--;","chk.cells.forEach(c=>occupied.set(key(c.x,c.y),w.id));if(!infiniteWallsMode)actor.walls--;","no barrier deduction");
replaceRequired("youStock.textContent=`${you.walls} барьеров`;cpuStock.textContent=`${cpu.walls} барьеров`;","youStock.textContent=infiniteWallsMode?'∞ барьеров':you.walls+' барьеров';cpuStock.textContent=infiniteWallsMode?'∞ барьеров':cpu.walls+' барьеров';","infinite HUD");
replaceRequired("stockNote.textContent=`Осталось ${actor.walls}`;stockInline.textContent=actor.walls;","stockNote.textContent=infiniteWallsMode?'Барьеры без ограничений':'Осталось '+actor.walls;stockInline.textContent=infiniteWallsMode?'∞':actor.walls;","stock counter");

fixedHtml = fixedHtml.replaceAll('TACTICAL STRATEGY · 0.8', 'TACTICAL STRATEGY · 1.2');
fixedHtml = fixedHtml.replaceAll('Выбери персонажа и соседнюю клетку', 'Коснись соседней клетки для хода или своей фигуры для подсветки шагов');
fixedHtml = fixedHtml.replaceAll('Выбери ориентацию и коснись клетки для установки.', 'Выбери ориентацию барьера, затем коснись клетки. Путь к финишу должен оставаться открытым.');
fixedHtml = fixedHtml.replaceAll(
  'Выбери своего персонажа, затем соседнюю клетку.<br>Или поставь барьер, чтобы изменить путь соперника.',
  'Коснись соседней клетки для хода. Коснись своей фигуры, чтобы подсветить доступные шаги.<br>Поставь барьер, чтобы изменить маршрут соперника.'
);
fixedHtml = fixedHtml.replace(
  'grantMatchCoins(who);updateTurnUI();if(gameMode',
  "grantMatchCoins(who);updateTurnUI();window.GALRUSH_UI?.showVictory?.(who);if(gameMode!=='local')setTimeout(()=>window.GALRUSH_ADS?.showAdBreak?.(),1700);if(gameMode"
);


replaceRequired("canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,id:e.pointerId}});canvas.addEventListener('pointermove',e=>{if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>10)pointer.moved=true;if(e.pointerType==='mouse'&&mode==='wall'){preview=cellFromPoint(e.clientX,e.clientY);draw()}});canvas.addEventListener('pointerleave',()=>{preview=null;if(mode==='wall')draw()});canvas.addEventListener('pointerup',e=>{if(!pointer)return;const moved=pointer.moved;pointer=null;if(moved)return;clickCell(cellFromPoint(e.clientX,e.clientY))});canvas.addEventListener('contextmenu',e=>e.preventDefault());","canvas.style.touchAction='none';canvas.style.userSelect='none';canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};try{canvas.setPointerCapture(e.pointerId)}catch{}});canvas.addEventListener('pointermove',e=>{if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>9)pointer.moved=true;if(mode==='wall'&&(e.pointerType==='mouse'||(pointer&&pointer.moved))){preview=cellFromPoint(e.clientX,e.clientY);draw()}});canvas.addEventListener('pointerleave',()=>{if(!pointer){preview=null;if(mode==='wall')draw()}});canvas.addEventListener('pointerup',e=>{if(!pointer)return;const moved=!!pointer.moved,releaseId=pointer.id;pointer=null;try{canvas.releasePointerCapture(releaseId)}catch{}const cell=cellFromPoint(e.clientX,e.clientY);if(moved){if(mode==='wall'&&cell)clickCell(cell);preview=null;draw();return;}preview=null;clickCell(cell)});canvas.addEventListener('pointercancel',()=>{pointer=null;preview=null;draw()});canvas.addEventListener('contextmenu',e=>e.preventDefault());",'mobile pointer input');
if (!fixedHtml.includes("movePawn(actor,cell,owner);finishPlayerAction('ХОД СДЕЛАН');")) throw new Error('Player movement hook not found.');
fixedHtml = fixedHtml.replaceAll("movePawn(actor,cell,owner);finishPlayerAction('ХОД СДЕЛАН');", "movePawn(actor,cell,owner);window.GALRUSH_MOBILE?.feedback('move');finishPlayerAction('ХОД СДЕЛАН');");
replaceRequired("addWall(center,orientation,owner);finishPlayerAction('БАРЬЕР УСТАНОВЛЕН');", "addWall(center,orientation,owner);window.GALRUSH_MOBILE?.feedback('wall');finishPlayerAction('БАРЬЕР УСТАНОВЛЕН');", 'mobile wall haptic');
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
  getBoardTheme(){return wallet.theme||'classic';},
  setBoardTheme(id){if(!THEMES.some(t=>t.id===id))return false;wallet.theme=id;wallet.ownedThemes=[...new Set([...(wallet.ownedThemes||['classic']),id])];document.body.dataset.grPalette=id;saveWallet();renderEconomy();draw();return true;},
  getSoundEnabled(){return !!soundOn;},
  setSoundEnabled(enabled){if(soundOn!==!!enabled)soundBtn.click();return !!soundOn;},
  setInfiniteWalls(enabled){infiniteWallsMode=!!enabled;},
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
const nextStageTag = '<script src="./gal-rush-next-stage.js" defer></script>';
const navigation21Tag = '<script src="./gal-rush-2.1-navigation.js" defer></script>';
const mobile23Tag = '<script src="./gal-rush-mobile-2.3.js" defer></script>';
if (!fixedHtml.includes(expansionTag)) fixedHtml = fixedHtml.replace('</body>', expansionTag + mainMenuTag + stage2Tag + nextStageTag + '</body>');
else if (!fixedHtml.includes(stage2Tag)) fixedHtml = fixedHtml.replace('</body>', stage2Tag + nextStageTag + '</body>');
else if (!fixedHtml.includes(nextStageTag)) fixedHtml = fixedHtml.replace('</body>', nextStageTag + '</body>');
if (!fixedHtml.includes(navigation21Tag)) fixedHtml = fixedHtml.replace('</body>', navigation21Tag + '</body>');
if (!fixedHtml.includes(mobile23Tag)) fixedHtml = fixedHtml.replace('</body>', mobile23Tag + '</body>');



for (const marker of ['chooseCpuAction', 'function cpuTurn', 'difficulty', 'selectedDifficulty', 'function wallCheck', 'function draw', 'let preview', 'preview=', 'wallMode.addEventListener', 'moveMode.addEventListener']) {
  const at = fixedHtml.lastIndexOf(marker);
  if (at >= 0) console.log('[GAL_RUSH_AI_INSPECT] ' + marker + ' @' + at + '\\n' + fixedHtml.slice(Math.max(0, at - 1300), Math.min(fixedHtml.length, at + 2600)).replace(/\\s+/g, ' '));
}

const cpuAt = fixedHtml.indexOf('chooseCpuAction');
if (cpuAt >= 0) console.log('[GAL_RUSH_CPU_BODY]\\n' + fixedHtml.slice(Math.max(0, cpuAt - 4200), Math.min(fixedHtml.length, cpuAt + 1300)).replace(/\\s+/g, ' '));
for (const term of ['easy','normal','hard','expert','difficulty','cpuDifficulty','aiLevel']) {
  const positions=[]; let cursor=-1;
  while ((cursor=fixedHtml.indexOf(term,cursor+1))>=0 && positions.length<30) positions.push(cursor);
  console.log('[GAL_RUSH_TERM] ' + term + ' ' + positions.join(','));
}
writeFileSync(new URL('../index.html', import.meta.url), fixedHtml, 'utf8');
console.log(`Restored GAL RUSH index.html (${Buffer.byteLength(fixedHtml)} bytes) from ${sourceParts.length} verified chunks.`);
