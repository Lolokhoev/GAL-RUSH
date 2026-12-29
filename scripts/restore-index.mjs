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
fixedHtml = fixedHtml.replace(/<title>[^<]*<\/title>/i, '<title>GAL RUSH — Tactical Strategy · v3.9.0</title>');
fixedHtml = fixedHtml.replace(/<meta name="description"[^>]*>/i, '<meta name="description" content="GAL RUSH — тактическая игра с ИИ, локальной дуэлью, тренировкой и 12 языками интерфейса." />');
fixedHtml = fixedHtml.replace('<span id="buildText">0.8</span>', '<span id="buildText">3.9.0</span>');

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
const matchResultHook = 'grantMatchCoins(who);updateTurnUI();if(gameMode';
if (!fixedHtml.includes(matchResultHook)) throw new Error('Match result recording hook was not found.');
fixedHtml = fixedHtml.replace(
  matchResultHook,
  "grantMatchCoins(who);updateTurnUI();window.GALRUSH_OFFLINE_PROGRESS?.recordResult?.({winner:who,mode:gameMode,difficulty:roundDifficulty,endless:infiniteWallsMode,challengeId:window.GALRUSH_DAILY_CHALLENGE?.getActiveId?.()||null});window.GALRUSH_COMPETITIVE?.recordResult?.({winner:who,mode:gameMode,difficulty:roundDifficulty,endless:infiniteWallsMode});window.GALRUSH_SOCIAL?.finishMatch?.(who);window.GALRUSH_UI?.showVictory?.(who);window.GALRUSH_SOCIAL?.fixResultLayer?.();if(gameMode!=='local')setTimeout(()=>window.GALRUSH_ADS?.showAdBreak?.(),1700);if(gameMode"
);


replaceRequired("canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,id:e.pointerId}});canvas.addEventListener('pointermove',e=>{if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>10)pointer.moved=true;if(e.pointerType==='mouse'&&mode==='wall'){preview=cellFromPoint(e.clientX,e.clientY);draw()}});canvas.addEventListener('pointerleave',()=>{preview=null;if(mode==='wall')draw()});canvas.addEventListener('pointerup',e=>{if(!pointer)return;const moved=pointer.moved;pointer=null;if(moved)return;clickCell(cellFromPoint(e.clientX,e.clientY))});canvas.addEventListener('contextmenu',e=>e.preventDefault());","canvas.style.touchAction='none';canvas.style.userSelect='none';canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};try{canvas.setPointerCapture(e.pointerId)}catch{}});canvas.addEventListener('pointermove',e=>{if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>9)pointer.moved=true;if(mode==='wall'&&(e.pointerType==='mouse'||(pointer&&pointer.moved))){preview=cellFromPoint(e.clientX,e.clientY);draw()}});canvas.addEventListener('pointerleave',()=>{if(!pointer){preview=null;if(mode==='wall')draw()}});canvas.addEventListener('pointerup',e=>{if(!pointer)return;const moved=!!pointer.moved,releaseId=pointer.id;pointer=null;try{canvas.releasePointerCapture(releaseId)}catch{}const cell=cellFromPoint(e.clientX,e.clientY);if(moved){if(mode==='wall'&&cell)clickCell(cell);preview=null;draw();return;}preview=null;clickCell(cell)});canvas.addEventListener('pointercancel',()=>{pointer=null;preview=null;draw()});canvas.addEventListener('contextmenu',e=>e.preventDefault());",'mobile pointer input');
if (!fixedHtml.includes("movePawn(actor,cell,owner);finishPlayerAction('ХОД СДЕЛАН');")) throw new Error('Player movement hook not found.');
fixedHtml = fixedHtml.replaceAll("movePawn(actor,cell,owner);finishPlayerAction('ХОД СДЕЛАН');", "movePawn(actor,cell,owner);window.GALRUSH_MOBILE?.feedback('move');window.GALRUSH_COMPETITIVE?.recordAction?.({type:'move',owner,to:cell,round});window.GALRUSH_SOCIAL?.onLocalAction?.({type:'move',owner,to:cell});finishPlayerAction('ХОД СДЕЛАН');");
replaceRequired("addWall(center,orientation,owner);finishPlayerAction('БАРЬЕР УСТАНОВЛЕН');", "addWall(center,orientation,owner);window.GALRUSH_MOBILE?.feedback('wall');window.GALRUSH_COMPETITIVE?.recordAction?.({type:'wall',owner,center,orientation,round});window.GALRUSH_SOCIAL?.onLocalAction?.({type:'wall',owner,center,orientation});finishPlayerAction('БАРЬЕР УСТАНОВЛЕН');", 'mobile wall haptic and match replay');
replaceRequired("function legalMoves(actor,other){return DIRS.map(d=>({x:actor.x+d.x,y:actor.y+d.y})).filter(p=>inBounds(p.x,p.y)&&!occupied.has(key(p.x,p.y))&&!(other.x===p.x&&other.y===p.y))}","function legalMoves(actor,other){\n  const out=[],seen=new Set();\n  const add=point=>{\n    const k=key(point.x,point.y);\n    if(!inBounds(point.x,point.y)||occupied.has(k)||seen.has(k))return;\n    seen.add(k);out.push(point);\n  };\n  for(const d of DIRS){\n    const next={x:actor.x+d.x,y:actor.y+d.y};\n    if(!inBounds(next.x,next.y)||occupied.has(key(next.x,next.y)))continue;\n    if(next.x!==other.x||next.y!==other.y){add(next);continue;}\n    const jump={x:other.x+d.x,y:other.y+d.y};\n    if(inBounds(jump.x,jump.y)&&!occupied.has(key(jump.x,jump.y))){add(jump);continue;}\n    const sides=d.x===0?[{x:1,y:0},{x:-1,y:0}]:[{x:0,y:1},{x:0,y:-1}];\n    for(const side of sides)add({x:other.x+side.x,y:other.y+side.y});\n  }\n  return out;\n}",'Quoridor jump and diagonal movement');
replaceRequired("function evaluatePosition(){if(cpu.y===0)return 10000;if(you.y===0)return-10000;const dy=distanceToFinish(you,cpu),dc=distanceToFinish(cpu,you);const wallBalance=(cpu.walls-you.walls)*0.72;const laneProgress=(you.y-cpu.y)*0.22;return(dy-dc)*8.5+wallBalance+laneProgress}","function routeTurns(path){\n  if(!path||path.length<3)return 0;\n  let turns=0,previous=null;\n  for(let i=1;i<path.length;i++){\n    const direction={x:path[i].x-path[i-1].x,y:path[i].y-path[i-1].y};\n    if(previous&&(direction.x!==previous.x||direction.y!==previous.y))turns++;\n    previous=direction;\n  }\n  return turns;\n}\nfunction evaluatePosition(){\n  if(cpu.y===0)return 10000;\n  if(you.y===0)return-10000;\n  const dy=distanceToFinish(you,cpu),dc=distanceToFinish(cpu,you);\n  const wallBalance=(cpu.walls-you.walls)*0.72;\n  const laneProgress=(you.y-cpu.y)*0.22;\n  return(dy-dc)*8.5+wallBalance+laneProgress;\n}",'tactical position evaluation');
replaceRequired("function chooseCpuAction(){let candidates=generateActions('cpu').sort((a,b)=>b.score-a.score);if(!candidates.length)return null;if(roundDifficulty==='easy'){const top=candidates.slice(0,Math.min(3,candidates.length));return top[Math.floor(Math.random()*top.length)]}const depthCandidates=roundDifficulty==='normal'?4:roundDifficulty==='hard'?8:12;let best=null,bestScore=-Infinity;for(const action of candidates.slice(0,depthCandidates)){const replyWorst=simulateAction('cpu',action,()=>{const replies=generateActions('you');if(!replies.length)return evaluatePosition();let worst=Infinity;for(const reply of replies){if(reply.score<worst)worst=reply.score;if(worst<=-9999)break}return worst});const combined=replyWorst*0.82+action.score*0.18;if(combined>bestScore){bestScore=combined;best=action}}return best||candidates[0]}","function chooseCpuAction(){const searched=window.GALRUSH_AI_SEARCH?.choose?.({difficulty:roundDifficulty||'normal',generateActions,simulateAction,evaluatePosition});if(searched)return searched;return generateActions('cpu').sort((a,b)=>b.score-a.score)[0]||null}",'bounded multi-ply CPU decision search');
const walletMarker = "function saveWallet(){try{localStorage.setItem(WALLET_KEY,JSON.stringify(wallet))}catch{}}";
const walletBridge = `
let extensionPaused=false, extensionCpuTurnPending=false, extensionAdMuted=false, extensionSoundBeforeAd=false;
window.GALRUSH_EXTENSION_API = {
  startOnlineMatch(isHost=true){
    clearTimeout(cpuTimer);clearOnline();extensionPaused=false;extensionCpuTurnPending=false;
    gameMode='local';difficulty='normal';difficultySelect.value=difficulty;infiniteWallsMode=false;round=1;
    resetGame();
    window.GALRUSH_EXPANSION?.refresh?.();
    if(!isHost){const x=you.x,y=you.y;you.x=cpu.x;you.y=cpu.y;cpu.x=x;cpu.y=y;draw();updateTurnUI();}
    modeModal.classList.add('hidden');helpModal.classList.add('hidden');window.GALRUSH_SOCIAL?.refreshReactions?.();
    return state==='playing'&&gameMode==='local'&&turn==='you';
  },
  setOnlineTurn(owner){
    if(owner!=='you'&&owner!=='cpu')return false;
    if(state!=='playing'||gameMode!=='local')return false;
    turn=owner;updateTurnUI();return true;
  },
  applyOnlineAction(action){
    if(!action||gameMode!=='local'||state!=='playing')return false;
    const owner=action.owner;
    if(owner!=='you'&&owner!=='cpu')return false;
    const actor=owner==='you'?you:cpu,other=owner==='you'?cpu:you;
    if(action.type==='move'){
      const to=action.to;
      if(!to||!Number.isInteger(to.x)||!Number.isInteger(to.y))return false;
      if(!legalMoves(actor,other).some(p=>p.x===to.x&&p.y===to.y))return false;
      turn=owner;movePawn(actor,{x:to.x,y:to.y},owner);finishPlayerAction('ХОД СОПЕРНИКА');
      return true;
    }
    if(action.type==='wall'){
      const center=action.center,orientation=action.orientation;
      if(!center||!Number.isInteger(center.x)||!Number.isInteger(center.y)||
         center.x<0||center.x>8||center.y<0||center.y>11||
         !['h','v','horizontal','vertical'].includes(orientation))return false;
      turn=owner;addWall(center,orientation,owner);finishPlayerAction('БАРЬЕР СОПЕРНИКА');
      return true;
    }
    return false;
  },
  getWallet(){ return { coins: Number(wallet.coins)||0, ownedCosmetics: [...(wallet.ownedCosmetics||[])], equippedCosmetics: {...(wallet.equippedCosmetics||{})} }; },
  getProfile(){ return { name: profile.name||'Игрок', avatar: profile.avatar||'♟', xp: Number(profile.xp)||0, rating: Number(profile.rating)||500, stats: {...(profile.stats||{})} }; },
  getMatchState(){ return { state, turn, mode: gameMode, paused: extensionPaused, difficulty, roundDifficulty }; },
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
  getTacticalHint(){
    if(state!=='playing'||!isHumanTurn())return null;
    const owner=turn,actions=generateActions(owner);
    actions.sort((a,b)=>owner==='cpu'?b.score-a.score:a.score-b.score);
    const action=actions[0];if(!action)return null;
    const label=point=>String.fromCharCode(65+point.x)+(ROWS-point.y);
    if(action.type==='move')return{type:'move',to:{...action.to},label:'Лучший шаг: '+label(action.to)};
    return{type:'wall',center:{...action.center},axis:action.axis,label:'Лучший барьер: '+(action.axis==='h'?'горизонтальный':'вертикальный')+' · '+label(action.center)};
  },
  setInfiniteWalls(enabled){infiniteWallsMode=!!enabled;},
  startMatch(mode,level,endless=false){
    if(mode!=='cpu'&&mode!=='local')return false;
    clearTimeout(cpuTimer);
    clearOnline();
    extensionPaused=false;
    extensionCpuTurnPending=false;
    gameMode=mode;
    if(mode==='cpu'){
      const allowed=['easy','normal','hard','expert'];
      difficulty=allowed.includes(level)?level:'normal';
      difficultySelect.value=difficulty;
    }
    infiniteWallsMode=mode==='cpu'&&!!endless;
    round=1;
    resetGame();
    window.GALRUSH_EXPANSION?.refresh?.();
    modeModal.classList.add('hidden');
    helpModal.classList.add('hidden');
    window.GALRUSH_SOCIAL?.refreshReactions?.();
    return state==='playing'&&gameMode===mode&&turn==='you';
  },
  openOnlineSetup(){
    openModeModal();
    selectMode('online');
    return true;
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
  },
  grantCoins(amount){
    const value = Math.floor(Number(amount));
    if (!Number.isFinite(value) || value <= 0 || value > 5000) return false;
    wallet.coins = Math.max(0,Number(wallet.coins)||0) + value;
    saveWallet();
    const balance = String(wallet.coins);
    for (const id of ['coinBalance','walletBalance']) { const node=document.getElementById(id); if(node) node.textContent=balance; }
    renderEconomy();
    return true;
  }
};`;
if (!fixedHtml.includes(walletMarker)) throw new Error('GAL RUSH wallet integration point was not found.');
fixedHtml = fixedHtml.replace(walletMarker, walletMarker + walletBridge);

// Attach the dedicated GameMonetize adapter before the app scripts execute.
const adScriptTags = '<script src="./gal-rush-ads-config.js"></script><script src="./gal-rush-ads.js"></script>';
if (!fixedHtml.includes('gal-rush-ads.js')) {
  fixedHtml = fixedHtml.replace('</head>', adScriptTags + '</head>');
}
if (!fixedHtml.includes('gal-rush-ads-config.js') || !fixedHtml.includes('gal-rush-ads.js')) {
  throw new Error('GameMonetize config or adapter is not attached to the page.');
}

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
        window.GALRUSH_V2_API?.setAdMuted?.(true);
        window.GALRUSH_V2_API?.pause?.();
        window.GALRUSH_EXTENSION_API?.pauseGame?.();
        window.GALRUSH_EXTENSION_API?.setAdMuted?.(true);
        break;
      case 'SDK_GAME_START':
        window.GALRUSH_EXTENSION_API?.setAdMuted?.(false);
        window.GALRUSH_EXTENSION_API?.resumeGame?.();
        window.GALRUSH_V2_API?.setAdMuted?.(false);
        window.GALRUSH_V2_API?.resume?.();
        break;
    }
  }
};
(function(a, b, c) {
  var d = a.getElementsByTagName(b)[0];
  a.getElementById(c) || (a = a.createElement(b), a.id = c, a.src = 'https://api.gamemonetize.com/sdk.js', d.parentNode.insertBefore(a, d));
})(document, 'script', 'gamemonetize-sdk');
</script>`;
if (!fixedHtml.includes('gal-rush-ads.js') && !fixedHtml.includes('window.SDK_OPTIONS')) fixedHtml = fixedHtml.replace('</head>', gameMonetizeSdk + '</head>');

const expansionTag = '<script src="./gal-rush-expansion.js" defer></script>';
const stage2Tag = '<script src="./gal-rush-stage2.js" defer></script>';
const nextStageTag = '<script src="./gal-rush-next-stage.js" defer></script>';
const navigation21Tag = '<script src="./gal-rush-2.1-navigation.js" defer></script>';
const mobile23Tag = '<script src="./gal-rush-mobile-2.3.js" defer></script>';
const ai24Tag = '<script src="./gal-rush-ai-2.4.js" defer></script>';
const wallrush25Tag = '<script src="./gal-rush-wallrush-ui-2.5.js" defer></script>';
fixedHtml = fixedHtml.replaceAll('<script src="./gal-rush-main-menu.js" defer></script>', '');
if (!fixedHtml.includes(expansionTag)) fixedHtml = fixedHtml.replace('</body>', expansionTag + stage2Tag + nextStageTag + '</body>');
else if (!fixedHtml.includes(stage2Tag)) fixedHtml = fixedHtml.replace('</body>', stage2Tag + nextStageTag + '</body>');
else if (!fixedHtml.includes(nextStageTag)) fixedHtml = fixedHtml.replace('</body>', nextStageTag + '</body>');
if (!fixedHtml.includes(navigation21Tag)) fixedHtml = fixedHtml.replace('</body>', navigation21Tag + '</body>');
if (!fixedHtml.includes(mobile23Tag)) fixedHtml = fixedHtml.replace('</body>', mobile23Tag + '</body>');
if (!fixedHtml.includes(ai24Tag)) fixedHtml = fixedHtml.replace('</body>', ai24Tag + '</body>');
if (!fixedHtml.includes(wallrush25Tag)) fixedHtml = fixedHtml.replace('</body>', wallrush25Tag + '</body>');



fixedHtml = fixedHtml.replaceAll('v3.1.0', 'v3.2.0');
writeFileSync(new URL('../index.html', import.meta.url), fixedHtml, 'utf8');
console.log(`Restored GAL RUSH index.html (${Buffer.byteLength(fixedHtml)} bytes) from ${sourceParts.length} verified chunks.`);
