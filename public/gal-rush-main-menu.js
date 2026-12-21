(() => {
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch{return f}};
const PROFILE='galrush_profile_v1',WALLET='galrush_wallet_v1',PREFS='galrush_expansion_prefs_v1';
let prefs={sound:null,reducedMotion:false,vibration:true,highContrast:false,largeControls:false,...read(PREFS,{})};
const SETUP='galrush_match_setup_v1';
const setup=read(SETUP,{});
let page='home',selectedMode=['cpu','infinite','local','online'].includes(setup.mode)?setup.mode:'cpu',selectedDifficulty=['easy','normal','hard','expert'].includes(setup.difficulty)?setup.difficulty:'normal',hasSession=false,startPending=false;
function saveSetup(){try{localStorage.setItem(SETUP,JSON.stringify({mode:selectedMode,difficulty:selectedDifficulty}))}catch{}}
const css=[
':root{color-scheme:dark;--gm-bg:#0d1112;--gm-panel:#151c1d;--gm-border:#2a3736;--gm-text:#e7eee9;--gm-muted:#91a19a;--gm-accent:#c2d2c5}',
'html,body{background:#0d1112!important;color:var(--gm-text)!important}body{background:radial-gradient(ellipse at 50% -18%,#263331 0%,#111819 43%,#0b1011 83%)!important}',
'.app{background:linear-gradient(180deg,#121a1b 0%,#0e1516 100%)!important;color:var(--gm-text)!important}',
'.player-card,.turn-line,.action-card,.wallet-hero,.econ-card,.level-card,.profile-stat,.achievement-item,.mission-row{background:#172021!important;border-color:#2b3937!important;box-shadow:none!important}',
'.player-card.active{border-color:#8fa89a!important;box-shadow:inset 0 0 0 1px #8fa89a44!important}',
'.action,.mini-btn,.top-btn,.icon-btn,.coin-pill,.mode-option,.shop-cat,.theme-item{background:#1b2828!important;border:1px solid #34413e!important;color:#e3ebe5!important;box-shadow:none!important}',
'.action.primary,.econ-tab.active,.shop-cat.active{background:#c2d2c5!important;border-color:#c2d2c5!important;color:#111917!important}',
'.board-wrap{border:1px solid #354541!important;box-shadow:0 12px 30px #0006!important}canvas{filter:saturate(.62) contrast(1.02)}',
'.modal{background:#05090ad9!important;backdrop-filter:blur(8px)}.modal-card{background:#141c1d!important;border:1px solid #34413e!important;color:#e7eee9!important;box-shadow:0 24px 70px #0009!important}',
'.modal-card p,.modal-card small,.modal-card label{color:#a7b6ad!important}',
'#grxHub{background:#05090add!important;color:#e7eee9!important}#grxHub .shell{background:linear-gradient(180deg,#141c1d,#0f1516)!important;border-color:#34413e!important}#grxHub .head,#grxHub .tabs,#grxHub .foot{border-color:#2b3835!important}#grxHub .balance,#grxHub .card,#grxHub .item,#grxHub .setting{background:#172021!important;border-color:#2e3b38!important;color:#e7eee9!important}#grxHub .title b,#grxHub .card strong,#grxHub .item-copy b,#grxHub .setting-copy b{color:#e7eee9!important}#grxHub .title small,#grxHub .card p,#grxHub .item-copy p,#grxHub .setting-copy small,#grxHub .foot{color:#94a49b!important}#grxHub .tab,#grxHub .cat,#grxHub .btn,#grxHub .close{background:#202a29!important;border-color:#3a4742!important;color:#e5ece6!important}#grxHub .tab.active,#grxHub .cat.active,#grxHub .btn.primary{background:#c2d2c5!important;border-color:#c2d2c5!important;color:#111917!important}#grxHub .item-icon,#grxHub .mark{background:#202a29!important;color:#d4dfd6!important;border-color:#3a4742!important}',
'body[data-gr-theme]{filter:none!important}body[data-gr-theme] .app{background:linear-gradient(180deg,#121a1b 0%,#0e1516 100%)!important}',

'#grMainMenu{position:fixed;inset:0;z-index:10020;display:none;box-sizing:border-box;padding:env(safe-area-inset-top) 14px env(safe-area-inset-bottom);background:radial-gradient(ellipse at 50% -15%,#273432 0%,#111819 42%,#0b1011 82%);color:var(--gm-text);font-family:inherit}',
'#grMainMenu.open{display:flex;justify-content:center}body.gr-menu-open .app{visibility:hidden!important;opacity:0!important;pointer-events:none!important}',
'#grMainMenu .shell{width:min(620px,100%);height:100%;max-height:100%;display:flex;flex-direction:column;min-height:0}',
'#grMainMenu .top{display:flex;align-items:center;gap:12px;padding:12px 2px 17px;border-bottom:1px solid #d5e0d61c}',
'#grMainMenu .brand-mark{width:42px;height:42px;border-radius:13px;border:1px solid #8e9f9538;background:#1a2424;display:grid;place-items:center;color:#d9e3db;font-size:19px;font-weight:950;letter-spacing:-2px}',
'#grMainMenu .brand{flex:1;min-width:0}#grMainMenu .brand b{display:block;font-size:15px;letter-spacing:2.6px;font-weight:950}#grMainMenu .brand small{display:block;margin-top:3px;color:var(--gm-muted);font-size:9px;letter-spacing:1.6px}',
'#grMainMenu .balance{border:1px solid var(--gm-border);background:#151d1e;border-radius:12px;padding:9px 11px;color:#dce6de;font-size:11px;font-weight:900;white-space:nowrap}',
'#grMainMenu .body{min-height:0;overflow:auto;overscroll-behavior:contain;flex:1;padding:18px 1px 14px}',
'#grMainMenu .eyebrow{font-size:9px;color:#9eafa5;font-weight:900;letter-spacing:1.7px}',
'#grMainMenu .hero{padding:18px 17px;border:1px solid #34413c;border-radius:19px;background:linear-gradient(140deg,#1b2524,#131a1b 72%);position:relative;overflow:hidden}',
'#grMainMenu .hero:after{content:"";position:absolute;right:-48px;top:-74px;width:210px;height:210px;border-radius:50%;border:1px solid #d8e6db16;box-shadow:0 0 0 20px #d8e6db08,0 0 0 42px #d8e6db06;pointer-events:none}',
'#grMainMenu .hero h1{font-size:clamp(25px,6.6vw,36px);line-height:1.07;letter-spacing:-1.1px;margin:10px 0 9px;color:#edf2ed;font-weight:850;max-width:390px}',
'#grMainMenu .hero p{margin:0;color:#a6b4ac;font-size:12px;line-height:1.6;max-width:390px}',
'#grMainMenu .primary-cta{width:100%;margin-top:17px;min-height:54px;border:1px solid #c5d5c8;border-radius:13px;background:#c2d2c5;color:#111917;font:900 12px system-ui;letter-spacing:1.1px;cursor:pointer}',
'#grMainMenu .quick-title{display:flex;align-items:center;justify-content:space-between;margin:18px 2px 9px;color:#a9b7ae;font-size:9px;font-weight:900;letter-spacing:1.5px}',
'#grMainMenu .quick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
'#grMainMenu .quick{display:flex;align-items:center;gap:11px;min-width:0;text-align:left;padding:13px 12px;border:1px solid var(--gm-border);border-radius:13px;background:#151d1e;color:var(--gm-text);cursor:pointer}',
'#grMainMenu .quick .ico{width:34px;height:34px;flex:none;border-radius:10px;background:#202a29;border:1px solid #394541;display:grid;place-items:center;color:#cfdbd0;font-size:16px}',
'#grMainMenu .quick b{display:block;font-size:11px;font-weight:850}#grMainMenu .quick small{display:block;margin-top:3px;color:var(--gm-muted);font-size:9px}',
'#grMainMenu .resume{display:none;margin-top:9px;width:100%;padding:12px;border:1px solid #3c4a43;background:#182321;color:#dce7de;border-radius:12px;font-size:10px;font-weight:900;letter-spacing:.5px}#grMainMenu .resume.visible{display:block}',
'#grMainMenu .view-head{display:flex;align-items:center;gap:10px;margin-bottom:16px}#grMainMenu .back{width:35px;height:35px;border:1px solid var(--gm-border);border-radius:10px;background:#172020;color:#dbe4dc;font-size:17px}',
'#grMainMenu .view-head h2{margin:0;color:#eaf0eb;font-size:20px;letter-spacing:-.3px}#grMainMenu .view-head small{display:block;color:var(--gm-muted);font-size:9px;margin-top:4px}',
'#grMainMenu .mode-list{display:grid;gap:8px}#grMainMenu .mode-card{display:flex;align-items:center;gap:12px;width:100%;padding:13px;border:1px solid #2d3a38;border-radius:14px;background:#151d1e;color:#e8eee8;text-align:left;cursor:pointer}',
'#grMainMenu .mode-card.selected{border-color:#aabdaf;background:#1c2825;box-shadow:inset 0 0 0 1px #aabdaf33}#grMainMenu .mode-icon{width:42px;height:42px;display:grid;place-items:center;border:1px solid #3a4742;background:#202a28;border-radius:12px;color:#d2ded5;font-size:19px;flex:none}',
'#grMainMenu .mode-copy{flex:1;min-width:0}#grMainMenu .mode-copy b{font-size:12px}#grMainMenu .mode-copy small{display:block;color:#9caca2;font-size:9px;line-height:1.45;margin-top:4px}#grMainMenu .check{color:#c6d6c9;font-weight:900;font-size:17px}',
'#grMainMenu .difficulty{margin-top:14px;border:1px solid var(--gm-border);border-radius:13px;background:#151d1e;padding:13px}#grMainMenu .difficulty label{display:block;color:#a9b8af;font-size:9px;font-weight:900;letter-spacing:1px;margin-bottom:8px}',
'#grMainMenu select{width:100%;background:#202a29;border:1px solid #3b4943;border-radius:9px;color:#eaf0eb;padding:11px;font-size:12px}#grMainMenu .note{font-size:9px;color:#8f9e96;line-height:1.55;margin:10px 2px 0}',
'#grMainMenu .shop-choice{display:grid;gap:9px}#grMainMenu .shop-card{display:flex;align-items:center;gap:12px;padding:15px;border:1px solid var(--gm-border);border-radius:14px;background:#151d1e;color:var(--gm-text);text-align:left;cursor:pointer}',
'#grMainMenu .shop-symbol{width:45px;height:45px;display:grid;place-items:center;flex:none;border-radius:12px;background:#202a29;border:1px solid #394541;color:#d1ddd4;font-size:19px}#grMainMenu .shop-card b{display:block;font-size:12px}#grMainMenu .shop-card small{display:block;color:var(--gm-muted);font-size:9px;margin-top:4px;line-height:1.4}#grMainMenu .shop-card .arrow{margin-left:auto;color:#a6b5aa;font-size:18px}',
'#grMainMenu .stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#grMainMenu .stat{padding:14px;border:1px solid var(--gm-border);border-radius:13px;background:#151d1e}#grMainMenu .stat small{color:#97a79d;font-size:9px}#grMainMenu .stat b{display:block;font-size:22px;margin-top:6px;color:#e7eee8}#grMainMenu .stat p{margin:4px 0 0;color:#8e9d94;font-size:8px}',
'#grMainMenu .footer{padding:10px 0 5px;text-align:center;color:#6f7e76;font-size:8px;letter-spacing:.6px}',
'#grMainMenu[data-page="play"] .gr-bottom-nav{display:none!important}#grMainMenu[data-page="play"] .body{padding-bottom:14px!important}',
'#grMenuButton{width:29px;height:29px;display:grid;place-items:center;flex:none;border:1px solid #34413d;border-radius:9px;background:#1a2423;color:#dce6de;font-size:15px;cursor:pointer}#grxOpen{display:none!important}',
'body.gr-reduced-motion *,body.gr-reduced-motion *:before,body.gr-reduced-motion *:after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}',
'body.gr-high-contrast .app,body.gr-high-contrast .board-wrap,body.gr-high-contrast .player-card{outline:1px solid #e8eee8!important}body.gr-large-controls .action,body.gr-large-controls .top-btn,body.gr-large-controls .icon-btn{min-height:42px!important}',
'@media(min-width:700px){#grMainMenu{padding-left:22px;padding-right:22px}#grMainMenu .body{padding-top:25px}#grMainMenu .hero{padding:28px}#grMainMenu .quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}',
'@media(max-width:370px){#grMainMenu{padding-left:9px;padding-right:9px}#grMainMenu .top{gap:8px}#grMainMenu .brand b{font-size:13px}#grMainMenu .balance{padding:7px 8px;font-size:10px}#grMainMenu .quick{padding:10px 9px;gap:8px}}'
].join('\n');
const style=document.createElement('style');style.id='gr-main-menu-style';style.textContent=css;document.head.appendChild(style);
const root=document.createElement('div');root.id='grMainMenu';
root.innerHTML='<div class="shell"><header class="top"><div class="brand-mark">G.</div><div class="brand"><b>GAL RUSH</b><small>TACTICAL BOARD GAME</small></div><div class="balance" id="grMenuBalance">◈ 120 GC</div></header><main class="body" id="grMenuBody"></main><footer class="footer">THINK AHEAD · PLAY SMART</footer></div>';
document.body.appendChild(root);
const body=$('grMenuBody');
function profile(){return read(PROFILE,{name:'Игрок',avatar:'♟',xp:0,rating:500,stats:{}})}
function wallet(){return read(WALLET,{coins:120})}
function refresh(){const p=profile(),w=wallet(),coin=$('coinBalance');$('grMenuBalance').textContent='◈ '+(coin?coin.textContent:(Number(w.coins)||0).toLocaleString('ru-RU'))+' GC';return{p:p,w:w}}
function header(title,sub){return '<div class="view-head"><button class="back" data-action="home" aria-label="Назад">‹</button><div><h2>'+title+'</h2><small>'+sub+'</small></div></div>'}
function statsCompact(p){const s=p.stats||{};return '<div class="stat-grid"><div class="stat"><small>УРОВЕНЬ</small><b>'+Math.max(1,Math.floor((Number(p.xp)||0)/250)+1)+'</b><p>'+(Number(p.xp)||0)+' XP опыта</p></div><div class="stat"><small>РЕЙТИНГ</small><b>'+(Number(p.rating)||500)+'</b><p>Локальный профиль</p></div></div>'}
function home(){
 const p=refresh().p;
 return '<section class="hero"><div class="eyebrow">ВАША СЛЕДУЮЩАЯ ПАРТИЯ</div><h1>Планируй.<br>Блокируй. Побеждай.</h1><p>Пошаговая тактическая игра, где каждый ход меняет маршрут к финишу. Побеждает не самый быстрый, а тот, кто думает точнее.</p><div class="hero-board" aria-hidden="true"><i class="player"></i><i></i><i></i><i class="barrier"></i><i></i><i></i><i></i><i></i><i class="barrier"></i><i></i><i></i><i></i><i></i><i class="finish"></i></div><button class="primary-cta" data-action="play">НАЧАТЬ ИГРУ →</button><button class="resume '+(hasSession?'visible':'')+'" data-action="resume">↩ ВЕРНУТЬСЯ К ТЕКУЩЕЙ ПАРТИИ</button></section>'
 + '<div class="quick-title"><span>НАГРАДЫ И ЗАДАНИЯ</span><span>ПОЛУЧАЙ ЗА АКТИВНОСТЬ</span></div>'
 + '<div class="quick-grid"><button class="quick daily" data-action="bonus"><span class="ico">✦</span><span><b>Ежедневный бонус</b><small>Забрать награду за вход</small></span></button><button class="quick" data-action="tasks"><span class="ico">◎</span><span><b>Задания</b><small>Ежедневные и недельные цели</small></span></button></div>'
 + '<div class="quick-title"><span>МАГАЗИНЫ</span><span>56 ПРЕДМЕТОВ</span></div>'
 + '<div class="quick-grid"><button class="quick" data-action="shop"><span class="ico">◈</span><span><b>Магазин</b><small>45 предметов и оформление</small></span></button><button class="quick" data-action="extraShop"><span class="ico">✧</span><span><b>Коллекция</b><small>Дополнительные 11 предметов</small></span></button></div>'
 + '<div class="quick-title"><span>ПРОФИЛЬ И РЕЗУЛЬТАТЫ</span></div>'
 + '<div class="quick-grid"><button class="quick" data-action="profile"><span class="ico">♙</span><span><b>Профиль</b><small>Уровень и достижения</small></span></button><button class="quick" data-action="stats"><span class="ico">▤</span><span><b>Статистика</b><small>История и результаты</small></span></button></div>'
 + '<div class="quick-title"><span>НАСТРОЙКИ И СПРАВКА</span></div>'
 + '<div class="quick-grid"><button class="quick" data-action="settings"><span class="ico">⚙</span><span><b>Настройки</b><small>Звук и отображение</small></span></button><button class="quick" data-action="guide"><span class="ico">?</span><span><b>Как играть</b><small>Правила за минуту</small></span></button></div>'
 + '<div class="quick-title"><span>ТВОЙ ПРОГРЕСС</span></div>'+statsCompact(p);
}
function play(){
 const modes=[{id:'cpu',icon:'◉',title:'Против компьютера',desc:'Тренируй тактику против бота. Выбирай сложность.'},{id:'infinite',icon:'∞',title:'Бесконечные препятствия',desc:'Безлимитные барьеры для тебя и бота. Продумывай длинные ловушки.'},{id:'local',icon:'♟',title:'Два игрока на одном устройстве',desc:'Передавайте телефон после каждого хода.'},{id:'online',icon:'⌁',title:'Онлайн с другом',desc:'Играйте с разных устройств по коду комнаты.'}];
 return header('Новая партия','Сначала выбери режим, затем настрой матч.')+'<div class="mode-list">'+modes.map(m=>'<button class="mode-card '+(selectedMode===m.id?'selected':'')+'" data-mode-choice="'+m.id+'" type="button"><span class="mode-icon">'+m.icon+'</span><span class="mode-copy"><b>'+m.title+'</b><small>'+m.desc+'</small></span><span class="check">'+(selectedMode===m.id?'✓':'›')+'</span></button>').join('')+'</div><div class="difficulty" '+(['cpu','infinite'].includes(selectedMode)?'':'hidden')+'><label for="grMenuDifficulty">СЛОЖНОСТЬ СОПЕРНИКА</label><select id="grMenuDifficulty"><option value="easy" '+(selectedDifficulty==='easy'?'selected':'')+'>Лёгкая · 20 GC за победу</option><option value="normal" '+(selectedDifficulty==='normal'?'selected':'')+'>Умная · 35 GC за победу</option><option value="hard" '+(selectedDifficulty==='hard'?'selected':'')+'>Сложная · 55 GC за победу</option><option value="expert" '+(selectedDifficulty==='expert'?'selected':'')+'>Профи · 85 GC за победу</option></select><p class="note">Сложность фиксируется на время партии. Награды за матч зависят от выбранного уровня.</p></div><button class="primary-cta" data-action="start">'+(selectedMode==='online'?'ПЕРЕЙТИ К ОНЛАЙН-КОМНАТЕ':'НАЧАТЬ ПАРТИЮ')+' →</button><p class="note">В любом режиме нельзя полностью перекрыть путь к финишу. В режиме с бесконечными препятствиями запас барьеров не ограничен.</p>';
}
function shop(){
 const w=refresh().w;
 return header('Магазин','Оформление игры за GAL COINS · GC')+'<div class="shop-choice"><button class="shop-card" data-action="mainShop"><span class="shop-symbol">▦</span><span><b>Основной магазин</b><small>45 предметов · темы поля, персонажи, барьеры и эффекты</small></span><span class="arrow">›</span></button><button class="shop-card" data-action="extraShop"><span class="shop-symbol">✧</span><span><b>Коллекция GAL RUSH</b><small>11 дополнительных предметов · темы интерфейса, рамки и эффекты</small></span><span class="arrow">›</span></button></div><div class="stat" style="margin-top:10px"><small>ТВОЙ БАЛАНС</small><b>'+(Number(w.coins)||0).toLocaleString('ru-RU')+' GC</b><p>Монеты начисляются за матчи, задания и подтверждённую rewarded-рекламу в поддерживаемой Android-сборке.</p></div><p class="note">Все покупки косметические и не дают преимущества в игре. Покупки на этой версии сохраняются локально.</p>';
}
function guide(){
 return header('Как играть','Короткая инструкция перед первой партией.')+'<div class="mode-list"><article class="mode-card"><span class="mode-icon">①</span><span class="mode-copy"><b>Стартуй с чистого поля</b><small>В начале клетки свободны: на маршруте нет заранее расставленных барьеров.</small></span></article><article class="mode-card"><span class="mode-icon">②</span><span class="mode-copy"><b>Используй свои барьеры</b><small>У каждого игрока есть ограниченный запас препятствий. Размещай их в подходящий момент, чтобы менять маршрут и сдерживать соперника.</small></span></article><article class="mode-card"><span class="mode-icon">③</span><span class="mode-copy"><b>Доберись до финиша первым</b><small>Побеждает игрок, который первым достигает финиша. Следи за своим маршрутом и не трать барьеры без плана.</small></span></article></div><button class="primary-cta" data-action="play">ВЫБРАТЬ РЕЖИМ И СЛОЖНОСТЬ →</button><p class="note">Совет: не перекрывай себе путь. Перед размещением барьера оцени, какой маршрут останется доступен обоим игрокам.</p>';
}
function stats(){
 const p=profile(),s=p.stats||{},m=Number(s.matches)||0,w=Number(s.wins)||0;
 const vals=[['ПАРТИИ',m],['ПОБЕДЫ',w],['ПОРАЖЕНИЯ',Number(s.losses)||0],['ПРОЦЕНТ ПОБЕД',(m?Math.round(w/m*100):0)+'%'],['БАРЬЕРЫ',Number(s.barriersPlaced)||0],['ХОДЫ',Number(s.moves)||0],['ЛУЧШАЯ СЕРИЯ',Number(s.bestStreak)||0],['РЕЙТИНГ',Number(p.rating)||500]];
 return header('Статистика','Личные результаты на этом устройстве.')+'<div class="stat-grid">'+vals.map(v=>'<div class="stat"><small>'+v[0]+'</small><b>'+v[1]+'</b></div>').join('')+'</div><button class="primary-cta" data-action="profile">ОТКРЫТЬ ПРОФИЛЬ И ИСТОРИЮ</button>';
}
function render(){
 root.dataset.page=page;
 body.innerHTML=page==='home'?home():page==='play'?play():page==='guide'?guide():page==='shop'?shop():stats();
 const startButton=page==='play'?body.querySelector('[data-action="start"]'):null;
 if(startButton){
  startButton.type='button';
  startButton.addEventListener('click',event=>{
   event.preventDefault();
   event.__galRushLaunchHandled=true;
   if(startPending)return;
   startPending=true;
   const idleLabel=startButton.innerHTML;
   startButton.disabled=true;
   startButton.textContent='ЗАПУСК ПАРТИИ…';
   let started=false;
   try{started=launch()===true;}
   catch(error){showStartError(String(error?.message||error||'START_HANDLER_ERROR'));}
   if(!started){
    startPending=false;
    startButton.disabled=false;
    startButton.innerHTML=idleLabel;
   }
  });
 }
}
function show(next){page=next;render()}
function openMenu(next){
 if(hasSession)window.GALRUSH_EXTENSION_API?.pauseGame?.();
 root.style.removeProperty('display');
 root.setAttribute('aria-hidden','false');
 document.body.classList.remove('gr-match-active');
 document.body.classList.add('gr-menu-open');
 root.classList.add('open');
 show(next||'home');
}
function closeMenu(resume=false){
 root.classList.remove('open');
 document.body.classList.remove('gr-menu-open');
 if(resume&&hasSession){
  document.body.classList.add('gr-match-active');
  window.GALRUSH_EXTENSION_API?.resumeGame?.();
 }
}
function closeMenuForMatch(){
 root.classList.remove('open');
 root.style.display='none';
 root.setAttribute('aria-hidden','true');
 document.body.classList.remove('gr-menu-open');
 document.body.classList.add('gr-match-active');
 $('modeModal')?.classList.add('hidden');
 $('helpModal')?.classList.add('hidden');
}
function matchIsReady(mode){
 try{const current=window.GALRUSH_EXTENSION_API?.getMatchState?.();return current?.state==='playing'&&current?.mode===mode&&current?.turn==='you';}catch{return false}
}
function startThroughLegacyControls(mode,level,endless){
 const modeButton=$('modeBtn'),option=document.querySelector('.mode-option[data-mode="'+mode+'"]');
 if(!modeButton||!option)return false;
 const difficulty=$('difficulty');
 if(mode==='cpu'&&difficulty){difficulty.value=level;difficulty.dispatchEvent(new Event('change',{bubbles:true}));}
 modeButton.click();option.click();
 if(endless){window.GALRUSH_EXTENSION_API?.setInfiniteWalls?.(true);$('resetBtn')?.click();}
 return matchIsReady(mode);
}
function showStartError(detail){
 let note=$('grStartError');
 if(!note){note=document.createElement('p');note.id='grStartError';note.className='note';note.style.cssText='margin-top:12px;padding:12px;border:1px solid #9a5d50;border-radius:12px;background:#30201d;color:#ffd9cf;font-size:12px;line-height:1.5';const button=body.querySelector('[data-action="start"]');if(button)button.insertAdjacentElement('afterend',note);else body.appendChild(note);}
 note.textContent='Не удалось открыть игровое поле. Нажми ещё раз или обнови страницу. '+(detail?'Код: '+detail:'');
}
function launch(){
 const chosen=selectedMode;
 selectedDifficulty=$('grMenuDifficulty')?.value||selectedDifficulty;
 saveSetup();
 if(chosen==='online'){
  const openOnline=window.GALRUSH_EXTENSION_API?.openOnlineSetup;
  if(typeof openOnline!=='function'){showStartError('ONLINE_SETUP_UNAVAILABLE');return false;}
  closeMenu(false);openOnline();hasSession=true;document.body.classList.add('gr-match-active');return true;
 }
 const mode=chosen==='infinite'?'cpu':chosen;
 let started=false,detail='';
 const start=window.GALRUSH_EXTENSION_API?.startMatch;
 try{if(typeof start==='function')started=!!start(mode,selectedDifficulty,chosen==='infinite');else detail='GAME_RUNTIME_MISSING';}
 catch(error){detail=String(error?.message||error||'START_API_ERROR');}
 if(!started)started=matchIsReady(mode);
 if(!started){try{started=startThroughLegacyControls(mode,selectedDifficulty,chosen==='infinite');}catch(error){detail=String(error?.message||error||'LEGACY_START_ERROR');}}
 if(!started){console.error('GAL RUSH could not start a match:',detail||'MATCH_NOT_CONFIRMED');showStartError(detail||'MATCH_NOT_CONFIRMED');return false;}
 $('grStartError')?.remove();hasSession=true;startPending=false;closeMenuForMatch();return true;
}window.GALRUSH_UI=Object.assign(window.GALRUSH_UI||{},{openMenu,closeMenu});
function openNative(action){
 closeMenu(false);
 if(hasSession)document.body.classList.add('gr-match-active');
 if(action==='bonus'){$('walletButton')?.click();setTimeout(()=>{$('earnTab')?.click();$('dailyClaimBtn')?.focus()},80)}
 else if(action==='mainShop'){$('walletButton')?.click();setTimeout(()=>$('shopTab')?.click(),80)}
 else if(action==='extraShop'){$('grxOpen')?.click();setTimeout(()=>document.querySelector('#grxHub [data-tab="store"]')?.click(),80)}
 else if(action==='profile')$('profileButton')?.click();
 else if(action==='tasks'){$('profileButton')?.click();setTimeout(()=>{document.querySelector('[data-profile-tab="quests"]')?.click();$('profileQuests')?.scrollIntoView({behavior:prefs.reducedMotion?'auto':'smooth',block:'start'})},100)}
 else if(action==='settings'){$('grxOpen')?.click();setTimeout(()=>document.querySelector('#grxHub [data-tab="settings"]')?.click(),80)}
 else if(action==='rules')$('helpBtn')?.click();
}
root.addEventListener('click',e=>{
 if(e.__galRushLaunchHandled)return;
 const m=e.target.closest('[data-mode-choice]'),a=e.target.closest('[data-action]');
 if(m){selectedMode=m.dataset.modeChoice;saveSetup();show('play');return}
 if(!a)return;
 const x=a.dataset.action;
 if(x==='home')show('home');else if(x==='play')show('play');else if(x==='guide')show('guide');else if(x==='start')launch();else if(x==='resume'&&hasSession)closeMenu(true);else if(x==='shop')show('shop');else if(x==='stats')show('stats');else if(['bonus','mainShop','extraShop','profile','tasks','settings','rules'].includes(x))openNative(x);
});
root.addEventListener('change',e=>{if(e.target.id==='grMenuDifficulty'){selectedDifficulty=e.target.value;saveSetup()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('open')){if(page==='home')closeMenu(true);else show('home')}});
const menuButton=document.createElement('button');menuButton.id='grMenuButton';menuButton.type='button';menuButton.title='Главное меню';menuButton.setAttribute('aria-label','Открыть главное меню');menuButton.textContent='⌂';
const menuHeaderEl=$('modeBtn')?.parentElement;if(menuHeaderEl)menuHeaderEl.insertBefore(menuButton,$('modeBtn'));else document.body.appendChild(menuButton);
menuButton.addEventListener('click',()=>openMenu('home'));
document.body.classList.toggle('gr-reduced-motion',!!prefs.reducedMotion);
document.body.classList.toggle('gr-high-contrast',!!prefs.highContrast);
document.body.classList.toggle('gr-large-controls',!!prefs.largeControls);
document.body.classList.add('gr-menu-open');root.classList.add('open');render();
})();