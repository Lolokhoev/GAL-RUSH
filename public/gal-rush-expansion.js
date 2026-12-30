(() => {
'use strict';
const KEY='galrush_expansion_v1', PREF='galrush_expansion_prefs_v1';
const $=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const base={owned:[],equipped:{theme:'classic',frame:'none',board:'classic',effect:'none'}};
const prefBase={sound:null,reducedMotion:false,vibration:true,highContrast:false,largeControls:false,compactUI:false,showCoordinates:false,confirmExit:true,hapticLevel:'light'};
let data=read(KEY,base),prefs={...prefBase,...read(PREF,{})};
data={...base,...data,owned:Array.isArray(data.owned)?[...new Set(data.owned)]:[],equipped:{...base.equipped,...(data.equipped||{})}};
const catalog=[
{id:'theme_aurora',group:'theme',name:'Полярное сияние',desc:'Бирюзовые акценты и светлая сетка.',price:180,icon:'✦',rarity:'Редкая'},
{id:'theme_midnight',group:'theme',name:'Полночь',desc:'Глубокая тёмная палитра с ледяными линиями.',price:240,icon:'☾',rarity:'Редкая'},
{id:'theme_ember',group:'theme',name:'Жар',desc:'Тёплые красно-оранжевые акценты.',price:320,icon:'✹',rarity:'Эпическая'},
{id:'theme_royal',group:'theme',name:'Королевский',desc:'Фиолетовый интерфейс с золотыми деталями.',price:420,icon:'♛',rarity:'Эпическая'},
{id:'frame_silver',group:'frame',name:'Серебряная рамка',desc:'Серебряная окантовка аватара.',price:100,icon:'◇',rarity:'Обычная'},
{id:'frame_gold',group:'frame',name:'Золотая рамка',desc:'Золотой контур профиля.',price:220,icon:'✧',rarity:'Редкая'},
{id:'frame_cosmic',group:'frame',name:'Космическая рамка',desc:'Многослойное сияние аватара.',price:360,icon:'✺',rarity:'Эпическая'},
{id:'board_coords',group:'board',name:'Координатная сетка',desc:'Тонкие направляющие на игровом поле.',price:140,icon:'▦',rarity:'Обычная'},
{id:'board_neon',group:'board',name:'Неоновая сетка',desc:'Светящиеся границы игрового поля.',price:260,icon:'▧',rarity:'Редкая'},
{id:'effect_stars',group:'effect',name:'Звёздный финиш',desc:'Подсветка поля при завершении матча.',price:280,icon:'✷',rarity:'Редкая'},
{id:'effect_pulse',group:'effect',name:'Импульс',desc:'Пульсирующий эффект финального момента.',price:380,icon:'◎',rarity:'Эпическая'},
{id:'theme_nebula',group:'theme',name:'Туманность',desc:'Глубокий космический оттенок с холодным свечением.',price:480,icon:'✧',rarity:'Эпическая'},
{id:'theme_crimson',group:'theme',name:'Кримсон',desc:'Бордовая палитра для агрессивного стиля.',price:420,icon:'♦',rarity:'Редкая'},
{id:'theme_forest',group:'theme',name:'Изумрудный лес',desc:'Тёмно-зелёные акценты и спокойная сетка.',price:460,icon:'♣',rarity:'Эпическая'},
{id:'theme_sand',group:'theme',name:'Песчаная буря',desc:'Тёплая пустынная палитра.',price:360,icon:'☀',rarity:'Редкая'},
{id:'frame_onyx',group:'frame',name:'Обсидиан',desc:'Чёрная рамка с металлическим блеском.',price:300,icon:'⬟',rarity:'Редкая'},
{id:'frame_dragon',group:'frame',name:'Дракон',desc:'Огненная рамка профиля.',price:520,icon:'♜',rarity:'Легендарная'},
{id:'frame_ice',group:'frame',name:'Ледяная корона',desc:'Холодное сияние вокруг аватара.',price:440,icon:'❄',rarity:'Эпическая'},
{id:'board_marble',group:'board',name:'Мраморная доска',desc:'Каменная фактура игрового поля.',price:340,icon:'▤',rarity:'Редкая'},
{id:'board_arena',group:'board',name:'Арена',desc:'Контрастный контур соревновательного поля.',price:460,icon:'▧',rarity:'Эпическая'},
{id:'board_lava',group:'board',name:'Лавовый разлом',desc:'Тёплое красное свечение по краям.',price:520,icon:'♨',rarity:'Легендарная'},
{id:'effect_fire',group:'effect',name:'Огненный финиш',desc:'Огненная вспышка при завершении матча.',price:500,icon:'🔥',rarity:'Легендарная'},
{id:'effect_ice',group:'effect',name:'Ледяной финиш',desc:'Морозная вспышка при завершении матча.',price:500,icon:'❄',rarity:'Легендарная'},
{id:'effect_runes',group:'effect',name:'Рунический круг',desc:'Мистический импульс в финале.',price:580,icon:'ᚱ',rarity:'Легендарная'}
];
const groups={theme:'ТЕМЫ',frame:'РАМКИ',board:'ПОЛЕ',effect:'ЭФФЕКТЫ'};
const css=[
'#grxOpen{width:30px;height:30px;border-radius:9px;border:1px solid #d5ffb533;background:#14383b;color:#eaffdc;font-weight:900;font-size:16px;display:grid;place-items:center;cursor:pointer;flex:none}',
'#grxHub{position:fixed;inset:0;z-index:9999;display:none;background:#031317dc;backdrop-filter:blur(8px);padding:env(safe-area-inset-top) 8px env(safe-area-inset-bottom);box-sizing:border-box;color:#edffe9;font-family:inherit}',
'#grxHub.open{display:flex;align-items:center;justify-content:center}#grxHub .shell{width:min(720px,100%);height:min(820px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;border:1px solid #b9f58b3d;border-radius:18px;background:linear-gradient(160deg,#102f35,#092126 68%,#101e27);box-shadow:0 24px 80px #000b}',
'#grxHub .head{display:flex;align-items:center;gap:9px;padding:12px;border-bottom:1px solid #d8ffe51a}#grxHub .mark{width:36px;height:36px;border-radius:11px;background:#caff8d;color:#102b27;display:grid;place-items:center;font-weight:1000;font-size:19px}#grxHub .title{flex:1;min-width:0}#grxHub .title b{display:block;font-size:13px;letter-spacing:1px}#grxHub .title small{display:block;margin-top:3px;color:#a8c9bc;font-size:9px}#grxHub .balance{padding:7px 9px;border:1px solid #d5ffb52e;border-radius:10px;background:#0a252b;color:#d9ff91;font-weight:900;font-size:11px;white-space:nowrap}#grxHub .close{width:32px;height:32px;border:1px solid #d5ffb52e;border-radius:9px;background:#14383b;color:#efffea;font-size:19px}',
'#grxHub .tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:8px;border-bottom:1px solid #d8ffe51a}#grxHub .tab{min-width:0;padding:8px 2px;border:1px solid transparent;border-radius:8px;background:#0a252b;color:#a9cabb;font-size:9px;font-weight:900}#grxHub .tab.active{background:#d9ff91;color:#17302a;border-color:#d9ff91}',
'#grxHub .content{min-height:0;overflow:auto;overscroll-behavior:contain;padding:11px}#grxHub .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#grxHub .card{min-width:0;padding:11px;border:1px solid #d5ffb526;border-radius:12px;background:linear-gradient(145deg,#153a40,#0b282f)}#grxHub .card b{display:block;font-size:11px}#grxHub .card p{margin:5px 0 0;color:#a9c8bb;font-size:9px;line-height:1.45}#grxHub .value{font-size:20px;font-weight:1000;color:#d9ff91;margin:4px 0}#grxHub .section{font-size:9px;font-weight:1000;letter-spacing:1.1px;color:#b8d5c6;margin:4px 0 9px}',
'#grxHub .actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}#grxHub .btn{border:1px solid #d5ffb540;border-radius:9px;padding:8px 10px;background:#173d3d;color:#efffea;font-size:9px;font-weight:900;cursor:pointer}#grxHub .btn.primary{background:#d9ff91;color:#17302a;border-color:#d9ff91}#grxHub .btn:disabled{opacity:.5}',
'#grxHub .cats{display:flex;gap:5px;overflow:auto;padding:2px 0 9px}#grxHub .cat{flex:none;padding:7px 9px;border:1px solid #d5ffb533;border-radius:20px;background:#0a252b;color:#b9d1c5;font-size:8px;font-weight:900}#grxHub .cat.active{background:#d9ff91;color:#17302a}',
'#grxHub .item{display:flex;gap:8px;align-items:center;padding:9px;border:1px solid #d5ffb526;border-radius:12px;background:#103139;margin-bottom:7px}#grxHub .item-icon{width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:10px;background:#d9ff9117;color:#d9ff91;font-size:20px}#grxHub .item-copy{min-width:0;flex:1}#grxHub .item-copy b{font-size:10px}#grxHub .item-copy p{font-size:8px;color:#a8c9bb;line-height:1.35;margin:3px 0}#grxHub .item-copy small{color:#d9ff91;font-size:8px;font-weight:900}#grxHub .item .btn{flex:none;min-width:76px;padding:7px 5px}',
'#grxHub .setting{display:flex;align-items:center;gap:10px;padding:10px 3px;border-bottom:1px solid #d5ffb51c}#grxHub .setting-copy{flex:1;min-width:0}#grxHub .setting-copy b{font-size:10px}#grxHub .setting-copy small{display:block;color:#a8c9bb;font-size:8px;line-height:1.35;margin-top:3px}#grxHub .switch{width:40px;height:23px;flex:none;accent-color:#caff8d}',
'#grxHub .foot{padding:9px;border-top:1px solid #d8ffe51a;color:#87ab9e;font-size:8px;text-align:center}',
'#grxHub .grx-yandex-commerce{display:grid;gap:7px;margin:10px 0 12px;padding:10px;border:1px solid #b9d1ef;border-radius:13px;background:#edf4fc;color:#243b58}#grxHub .grx-yandex-commerce .section{color:#627994;margin:0}#grxHub .grx-yandex-offer{display:flex;align-items:center;gap:9px;padding:9px;border:1px solid #d7e2f0;border-radius:10px;background:#fff}#grxHub .grx-yandex-offer-copy{min-width:0;flex:1}#grxHub .grx-yandex-offer-copy b{display:block;color:#233b5a;font-size:10px}#grxHub .grx-yandex-offer-copy small{display:block;margin:4px 0;color:#7a8da4;font-size:8px;line-height:1.35}#grxHub .grx-yandex-price{display:flex;align-items:center;gap:4px;color:#315b91;font-size:9px;font-weight:900}#grxHub .grx-yandex-price img{width:14px;height:14px;object-fit:contain}#grxHub .grx-yandex-offer .btn{min-width:76px}#grxHub .grx-yandex-reward{display:flex;align-items:center;gap:10px;margin:8px 0 12px;padding:12px;border:1px solid #d9e5f4;border-radius:13px;background:linear-gradient(135deg,#f8fbff,#edf4fc);color:#294260}#grxHub .grx-yandex-reward-icon{width:38px;height:38px;display:grid;place-items:center;flex:none;border-radius:11px;background:#dceaff;color:#2464b1;font-size:19px}#grxHub .grx-yandex-reward-copy{min-width:0;flex:1}#grxHub .grx-yandex-reward-copy b{display:block;font-size:10px}#grxHub .grx-yandex-reward-copy small{display:block;margin-top:3px;color:#71849b;font-size:8px;line-height:1.35}#grxHub .grx-yandex-reward .btn{white-space:nowrap}',
'body.grx-reduced-motion *,body.grx-reduced-motion *:before,body.grx-reduced-motion *:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}',
'body.grx-high-contrast .app,body.grx-high-contrast .board-wrap,body.grx-high-contrast .player-card{outline:1px solid #efffe7!important;outline-offset:1px}body.grx-large-controls .action,body.grx-large-controls .top-btn,body.grx-large-controls .icon-btn{min-height:42px!important;font-size:11px!important}',
'body[data-gr-theme=theme_aurora]{filter:hue-rotate(10deg) saturate(1.12)}body[data-gr-theme=theme_midnight] .app{background:linear-gradient(145deg,#07141e,#111c2c)!important}body[data-gr-theme=theme_ember] .app{background:linear-gradient(145deg,#321d20,#10242a)!important}body[data-gr-theme=theme_royal] .app{background:linear-gradient(145deg,#251b3b,#10242a)!important}body[data-gr-theme=theme_nebula] .app{background:linear-gradient(145deg,#11152d,#20244a)!important}body[data-gr-theme=theme_crimson] .app{background:linear-gradient(145deg,#351923,#152438)!important}body[data-gr-theme=theme_forest] .app{background:linear-gradient(145deg,#102b27,#1c3b35)!important}body[data-gr-theme=theme_sand] .app{background:linear-gradient(145deg,#4a3421,#253445)!important}',
'body[data-gr-frame=frame_silver] #profileAvatar,body[data-gr-frame=frame_silver] #profileAvatarLarge{outline:2px solid #dce5eb;box-shadow:0 0 0 4px #aabac344}body[data-gr-frame=frame_gold] #profileAvatar,body[data-gr-frame=frame_gold] #profileAvatarLarge{outline:2px solid #ffd66b;box-shadow:0 0 0 4px #dca72c66}body[data-gr-frame=frame_cosmic] #profileAvatar,body[data-gr-frame=frame_cosmic] #profileAvatarLarge{outline:2px solid #d4a7ff;box-shadow:0 0 0 5px #8e61cd88,0 0 20px #c79affaa}body[data-gr-frame=frame_onyx] #profileAvatar,body[data-gr-frame=frame_onyx] #profileAvatarLarge{outline:3px solid #252b36;box-shadow:0 0 0 5px #73819988}body[data-gr-frame=frame_dragon] #profileAvatar,body[data-gr-frame=frame_dragon] #profileAvatarLarge{outline:3px solid #e05835;box-shadow:0 0 0 5px #a92c25aa,0 0 18px #ff8e4d88}body[data-gr-frame=frame_ice] #profileAvatar,body[data-gr-frame=frame_ice] #profileAvatarLarge{outline:3px solid #9de7ff;box-shadow:0 0 0 5px #66b9e688,0 0 16px #bceeffaa}',
'body[data-gr-board=board_coords] #boardWrap:after{content:"";position:absolute;inset:4px;border-radius:14px;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 calc(11.111% - 1px),#e6ffe72b calc(11.111% - 1px) 11.111%),repeating-linear-gradient(0deg,transparent 0 calc(8.333% - 1px),#e6ffe72b calc(8.333% - 1px) 8.333%)}body[data-gr-board=board_neon] #boardWrap{box-shadow:0 0 0 1px #b6fffa,0 0 18px #5effef77,inset 0 0 24px #5effef22!important}body[data-gr-board=board_marble] #boardWrap{background:linear-gradient(135deg,#dce2e9,#aab7c9)!important;box-shadow:inset 0 0 0 3px #ffffffaa,0 0 0 2px #899cb2}body[data-gr-board=board_arena] #boardWrap{box-shadow:0 0 0 3px #e0b75e,0 0 0 7px #26364f}body[data-gr-board=board_lava] #boardWrap{box-shadow:0 0 0 2px #e65d3b,0 0 18px #fa623a88}',
'body.grx-celebrate #boardWrap{animation:grxPulse .65s ease-in-out 2}@keyframes grxPulse{50%{filter:brightness(1.4) saturate(1.5);box-shadow:0 0 30px #d9ff91aa}}body[data-gr-effect=effect_fire].grx-celebrate #boardWrap{box-shadow:0 0 32px #ff653b!important;filter:saturate(1.5)}body[data-gr-effect=effect_ice].grx-celebrate #boardWrap{box-shadow:0 0 32px #9de7ff!important;filter:hue-rotate(12deg)}body[data-gr-effect=effect_runes].grx-celebrate #boardWrap{box-shadow:0 0 32px #b58aff!important;filter:contrast(1.1)}',
'@media(max-width:430px){#grxHub{padding-left:5px;padding-right:5px}#grxHub .shell{border-radius:14px}#grxHub .head{padding:10px}#grxHub .tabs{padding:6px;gap:3px}#grxHub .tab{font-size:8px;padding:8px 1px}#grxHub .content{padding:9px}#grxHub .card{padding:9px}}'
].join('');
const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
const root=document.createElement('div');root.id='grxHub';
root.innerHTML='<section class="shell" role="dialog" aria-modal="true" aria-label="GAL RUSH Club"><header class="head"><div class="mark">G</div><div class="title"><b>GAL RUSH CLUB</b><small>Коллекция · развитие · настройки</small></div><div class="balance" id="grxBalance">◈ 120 GC</div><button class="close" id="grxClose" type="button" aria-label="Закрыть">×</button></header><nav class="tabs"><button class="tab active" data-tab="overview">ОБЗОР</button><button class="tab" data-tab="tasks">ЗАДАНИЯ</button><button class="tab" data-tab="store">МАГАЗИН</button><button class="tab" data-tab="stats">СТАТИСТИКА</button><button class="tab" data-tab="settings">НАСТРОЙКИ</button></nav><main class="content" id="grxContent"></main><footer class="foot">Косметика не влияет на честность партии · GAL RUSH</footer></section>';
document.body.appendChild(root);
let activeTab='overview',activeCategory='theme',storeFilter='all',toastTimer=0;
function wallet(){try{return window.GALRUSH_EXTENSION_API?.getWallet?.()||{coins:Number($('coinBalance')?.textContent||0)}}catch{return{coins:0}}}
function profile(){try{return window.GALRUSH_EXTENSION_API?.getProfile?.()||{}}catch{return{}}}
function balance(){const n=Math.max(0,Math.floor(Number(wallet().coins)||0));if($('grxBalance'))$('grxBalance').textContent='◈ '+n+' GC';return n}
function updateCoordinatesOverlay(){
 const board=$('boardWrap');if(!board)return;
 let layer=$('grxCoordinateOverlay');
 if(!prefs.showCoordinates){
  layer?.remove();
  if(board.dataset.grxCoordPosition!==undefined){board.style.position=board.dataset.grxCoordPosition;delete board.dataset.grxCoordPosition}
  return;
 }
 if(!layer){
  if(getComputedStyle(board).position==='static'){board.dataset.grxCoordPosition=board.style.position||'';board.style.position='relative'}
  layer=document.createElement('div');layer.id='grxCoordinateOverlay';layer.className='grx-coordinate-overlay';layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<div class="grx-coordinate-top">'+Array.from('ABCDEFGHI',x=>'<span>'+x+'</span>').join('')+'</div><div class="grx-coordinate-side">'+Array.from({length:9},(_,i)=>'<span>'+(9-i)+'</span>').join('')+'</div>';
  board.appendChild(layer);
 }
}
function apply(){
 document.body.dataset.grTheme=data.equipped.theme||'classic';document.body.dataset.grFrame=data.equipped.frame||'none';document.body.dataset.grBoard=data.equipped.board||'classic';document.body.dataset.grEffect=data.equipped.effect||'none';
 for(const [key,cls] of Object.entries({reducedMotion:'grx-reduced-motion',highContrast:'grx-high-contrast',largeControls:'grx-large-controls',compactUI:'grx-compact-ui'}))document.body.classList.toggle(cls,!!prefs[key]);
 const snd=$('soundBtn'),api=window.GALRUSH_EXTENSION_API;
 if(prefs.sound===null&&api?.getSoundEnabled)prefs.sound=!!api.getSoundEnabled();
 if(snd&&prefs.sound!==null&&snd.dataset.grInit!=='1'){snd.dataset.grInit='1';if(snd.textContent.includes('♫')!==!!prefs.sound)snd.click()}
 updateCoordinatesOverlay();
}
function notify(message){
 let el=$('grxToast');if(!el){el=document.createElement('div');el.id='grxToast';document.body.appendChild(el)}
 el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400);
}
function getPreference(key){return Object.prototype.hasOwnProperty.call(prefBase,key)?prefs[key]:undefined}
function setPreference(key,value){
 if(!Object.prototype.hasOwnProperty.call(prefBase,key))return false;
 if(key==='hapticLevel'&&!['off','light','medium','strong'].includes(value))return false;
 prefs[key]=value;apply();savePrefs();if(root?.classList.contains('open'))render();return true;
}
window.GALRUSH_SETTINGS=Object.freeze({get:getPreference,set:setPreference,getAll:()=>({...prefs})});
function save(){write(KEY,data)}function savePrefs(){write(PREF,prefs)}
function card(title,value,desc){return '<article class="card"><b>'+title+'</b><div class="value">'+value+'</div><p>'+desc+'</p></article>'}
function renderOverview(){
 const p=profile(),s=p.stats||{},w=Number(s.wins)||0,m=Number(s.matches)||0,owned=catalog.filter(i=>data.owned.includes(i.id)).length;
 const winRate=m?Math.round(w/m*100):0;
 return '<section class="club-hero"><div class="club-kicker">GAL RUSH · ТВОЯ БАЗА</div><h2>Клуб игрока</h2><p>Прогресс, задания, коллекция и параметры игры — в одном месте.</p><div class="club-badges"><span>◈ '+balance()+' GC</span><span>✦ '+owned+' предметов</span><span>♜ '+(Number(p.xp)||0)+' XP</span></div></section>'+
 '<div class="section">ТВОЙ ПРОГРЕСС</div><div class="grid">'+card('Матчи',m,'Завершено партий')+card('Победы',w,'Процент побед · '+winRate+'%')+card('Коллекция',owned,'Косметические предметы')+card('Уровень',Math.max(1,Math.floor((Number(p.xp)||0)/100)+1),'Опыт профиля')+'</div>'+
 '<div class="section">БЫСТРЫЙ ДОСТУП</div><div class="club-actions">'+
 '<button class="club-action" data-tab="tasks"><span class="club-action-icon blue">▣</span><span><b>Миссии и награды</b><small>Задания дня · задачи недели</small></span><i>›</i></button>'+
 '<button class="club-action" data-tab="store"><span class="club-action-icon purple">✦</span><span><b>Магазин и коллекция</b><small>Темы · рамки · поле · эффекты</small></span><i>›</i></button>'+
 '<button class="club-action" data-tab="stats"><span class="club-action-icon green">◷</span><span><b>Статистика</b><small>Матчи · победы · серии</small></span><i>›</i></button>'+
 '<button class="club-action" data-tab="settings"><span class="club-action-icon amber">⚙</span><span><b>Настройки игры</b><small>Звук · управление · доступность</small></span><i>›</i></button>'+
 '</div><div class="club-feature-row"><button class="btn primary" data-action="competition">Открыть центр миссий</button><button class="btn" data-action="season">Сезонный пропуск</button></div>'+
 '<p class="club-footnote">Игровая валюта и косметика пока хранятся на этом устройстве. Реальные покупки отключены.</p>';
}
function escapeStoreText(value){
 return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function yandexPrice(product){
 if(!product)return 'Товар не настроен в Консоли Яндекс Игр';
 let icon='';
 try{
  const uri=typeof product.getPriceCurrencyImage==='function'?product.getPriceCurrencyImage('small'):'';
  if(typeof uri==='string'&&/^https:\/\//i.test(uri))icon='<img src="'+escapeStoreText(uri)+'" alt="" loading="lazy">';
 }catch{}
 return icon+'<span>'+escapeStoreText(product.price||'Цена недоступна')+'</span>';
}
function yandexOffer(productKey,title,description){
 const api=window.GALRUSH_PURCHASES;
 const product=api?.getProduct?.(productKey)||null;
 const owned=!!api?.has?.(productKey);
 const ready=!!api?.isAvailable?.(productKey);
 const button=owned?'КУПЛЕНО':ready?'КУПИТЬ':'НЕ НАСТРОЕНО';
 return '<article class="grx-yandex-offer"><div class="grx-yandex-offer-copy"><b>'+title+'</b><small>'+description+'</small><div class="grx-yandex-price">'+yandexPrice(product)+'</div></div><button class="btn '+(ready&&!owned?'primary':'')+'" type="button" data-yandex-purchase="'+productKey+'" '+(owned||!ready?'disabled':'')+'>'+button+'</button></article>';
}
function yandexCommerceMarkup(){
 if(!window.GALRUSH_PLATFORM?.isYandexGames)return '';
 return '<section class="grx-yandex-commerce"><div class="section">ПОКУПКИ ЯНДЕКС ИГР</div>'+
  yandexOffer('no_ads','Без межматчевой рекламы','Убирает межматчевые объявления, которые вызывает игра. Стартовый блок Яндекс Игр и добровольное видео за бонус остаются.')+
  yandexOffer('season_pass','Премиум-пропуск','Открывает премиальные награды всех 30 уровней сезона.')+
  '</section>';
}
function yandexRewardMarkup(){
 if(!window.GALRUSH_PLATFORM?.isYandexGames||typeof window.GALRUSH_ADS?.showRewardedAd!=='function')return '';
 return '<article class="grx-yandex-reward"><span class="grx-yandex-reward-icon">▶</span><span class="grx-yandex-reward-copy"><b>Получить 30 GAL COINS</b><small>Добровольный просмотр видео. Награда начисляется только после подтверждения Яндекс Игр.</small></span><button class="btn primary" type="button" data-yandex-reward>Смотреть</button></article>';
}
function renderStore(){
 const cats=Object.keys(groups).map(k=>'<button class="cat '+(k===activeCategory?'active':'')+'" data-category="'+k+'">'+groups[k]+'</button>').join('');
 const ownedCount=catalog.filter(i=>data.owned.includes(i.id)).length;
 const visibleItems=catalog.filter(i=>i.group===activeCategory&&(storeFilter==='all'||data.owned.includes(i.id)));
 const items=visibleItems.map(i=>{
  const own=data.owned.includes(i.id),equipped=data.equipped[i.group]===i.id;
  const label=equipped?'ИСПОЛЬЗУЕТСЯ':own?'НАДЕТЬ':'◈ '+i.price+' GC';
  const rarityClass=i.rarity==='Легендарная'?'legendary':i.rarity==='Эпическая'?'epic':'rare';
  return '<article class="item"><div class="item-icon">'+i.icon+'</div><div class="item-copy"><b>'+i.name+'</b><p>'+i.desc+'</p><small>'+i.rarity+'</small><span class="item-badge '+rarityClass+'">'+(equipped?'АКТИВНО':own?'В КОЛЛЕКЦИИ':'ДОСТУПНО')+'</span></div><button class="btn '+(own?'':'primary')+'" data-item="'+i.id+'" '+(equipped?'disabled':'')+'>'+label+'</button></article>'
 }).join('');
 return '<section class="club-store-hero"><div><b>СОБЕРИ СВОЙ СТИЛЬ</b><small>Предметы меняют оформление, но не влияют на силу игрока.</small></div><strong>◈ '+balance()+' GC</strong></section>'+
 yandexCommerceMarkup()+yandexRewardMarkup()+
 '<div class="store-filter"><button class="'+(storeFilter==='all'?'active':'')+'" data-store-filter="all">Все предметы <b>'+catalog.length+'</b></button><button class="'+(storeFilter==='owned'?'active':'')+'" data-store-filter="owned">Моя коллекция <b>'+ownedCount+'</b></button></div>'+
 '<div class="cats">'+cats+'</div>'+ (items||'<article class="card empty-collection"><b>В этой категории пока пусто</b><p>Сыграй ещё партии, получи GAL COINS и пополни коллекцию.</p><button class="btn primary" data-action="wallet">Как получить GC</button></article>')+
 (window.GALRUSH_PLATFORM?.isYandexGames ? '' : '<article class="club-coming-soon"><div class="coming-kicker">В РАЗРАБОТКЕ</div><b>Премиум-предметы и наборы</b><p>Покупки за реальные деньги появятся после подключения российского платёжного сервиса. Сейчас оплата отключена, списаний нет.</p><span>СКОРО</span></article>');
}
function renderStats(){
 const p=profile(),s=p.stats||{},m=Number(s.matches)||0,w=Number(s.wins)||0;
 return '<div class="section">ТАКТИЧЕСКАЯ СТАТИСТИКА</div><div class="grid">'+card('Матчи',m,'Завершённые партии')+card('Победы',w,'Успешные финиши')+card('Поражения',Number(s.losses)||0,'Партии без победы')+card('Процент побед',(m?Math.round(w/m*100):0)+'%','От общего числа матчей')+card('Барьеры',Number(s.barriersPlaced)||0,'Установлено препятствий')+card('Ходы',Number(s.moves)||0,'Перемещения')+card('Лучшая серия',Number(s.bestStreak)||0,'Победы подряд')+card('Рейтинг',Number(p.rating)||500,'Локальный рейтинг')+'</div><div class="actions"><button class="btn" data-action="profile">Полный профиль и история</button></div>'
}
function setting(key,title,desc){
 return '<label class="setting"><span class="setting-copy"><b>'+title+'</b><small>'+desc+'</small></span><input class="switch" type="checkbox" data-pref="'+key+'" '+(prefs[key]?'checked':'')+'></label>';
}
function prefSelect(key,title,desc,options){
 return '<div class="setting select-setting"><span class="setting-copy"><b>'+title+'</b><small>'+desc+'</small></span><select class="select" data-pref-select="'+key+'">'+options.map(o=>'<option value="'+o.value+'" '+(prefs[key]===o.value?'selected':'')+'>'+o.label+'</option>').join('')+'</select></div>';
}
function renderTasks(){
 return '<section class="club-feature-row"><button class="btn primary" data-action="competition">Открыть центр миссий</button><button class="btn" data-action="season">Сезонный пропуск · 30 уровней</button></section>'+
 '<div class="section">ЕЖЕДНЕВНЫЙ ПРОГРЕСС</div><article class="card"><b>Тактическая задача дня</b><p>Решай короткие игровые задачи, получай XP и развивай профиль. Задания и награды открываются в центре соревнований.</p><div class="actions"><button class="btn primary" data-action="competition">Перейти к задачам</button></div></article>'+
 '<article class="card"><b>Недельный вызов</b><p>Играй матчи против ИИ и выполняй цели недели. Соревновательный рейтинг пока локальный, публичных турниров нет.</p><div class="actions"><button class="btn" data-action="stats">Моя статистика</button></div></article>'+
 '<article class="club-coming-soon"><div class="coming-kicker">СКОРО</div><b>Сезонные таблицы и турниры</b><p>Публичные рейтинги и турниры появятся после серверной проверки правил матчей.</p></article>';
}
function renderSettings(){
 const snd=window.GALRUSH_EXTENSION_API?.getSoundEnabled?.();
 if(typeof snd==='boolean')prefs.sound=snd;
 return '<section class="club-settings-hero"><b>Настрой GAL RUSH под себя</b><p>Изменения сохраняются на этом устройстве сразу после переключения.</p></section>'+
 '<div id="galRushLocaleRow" class="setting select-setting"><span class="setting-copy"><b>Язык интерфейса</b><small>Выбери язык интерфейса.</small></span><select id="galRushLocale" class="select" aria-label="Язык интерфейса"></select></div>'+
 '<div class="section">ЗВУК И ОТКЛИК</div>'+
 setting('sound','Звуки игры','Звуки ходов, барьеров и завершения партии.')+
 setting('vibration','Виброотклик','Короткий отклик при нажатии, если устройство поддерживает вибрацию.')+
 prefSelect('hapticLevel','Сила вибрации','Выбери длительность отклика.',[{value:'light',label:'Лёгкая'},{value:'medium',label:'Средняя'},{value:'strong',label:'Сильная'},{value:'off',label:'Отключена'}])+
 '<div class="section">ВНЕШНИЙ ВИД</div>'+
 setting('reducedMotion','Меньше анимаций','Отключает лишнее движение и вспышки интерфейса.')+
 setting('highContrast','Высокий контраст','Усиливает контуры карточек и интерактивных элементов.')+
 setting('largeControls','Крупные кнопки','Увеличивает зоны касания и основные действия.')+
 setting('compactUI','Компактный интерфейс','Уменьшает отступы в Клубе и настройках.')+
 setting('showCoordinates','Координаты поля','Показывает буквы и номера по краям игрового поля.')+
 '<div class="section">ПАРТИЯ И ДАННЫЕ</div>'+
 setting('confirmExit','Подтверждать выход из онлайн-комнаты','Предупреждение перед закрытием комнаты с другом.')+
 '<article class="card"><b>РЕЗЕРВНАЯ КОПИЯ</b><p>Экспортируй профиль перед очисткой браузера или переносом на другое устройство.</p><div class="actions"><button class="btn primary" data-action="export">Экспорт профиля</button><button class="btn" data-action="import">Импорт профиля</button></div></article>'+
 '<article class="card"><b>СБРОС ОФОРМЛЕНИЯ</b><p>Вернёт стандартную тему, рамку, поле и эффект. Баланс и игровой профиль не сбрасываются.</p><div class="actions"><button class="btn" data-action="reset">Сбросить оформление</button></div></article>'+
 '<p class="club-footnote">Игровой прогресс и косметика пока хранятся локально. Онлайн-синхронизация профиля и перенос GC ещё не включены.</p>';
}
function render(){
 const c=$('grxContent');if(!c)return;
 c.innerHTML=activeTab==='overview'?renderOverview():activeTab==='store'?renderStore():activeTab==='stats'?renderStats():activeTab==='tasks'?renderTasks():renderSettings();
 root.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===activeTab));balance()
}
function open(tab){
 activeTab=['overview','tasks','store','stats','settings'].includes(tab)?tab:'overview';
 root.classList.add('open');render();$('grxContent').scrollTop=0;document.dispatchEvent(new CustomEvent('galrush:club-open',{detail:{tab:activeTab}}));$('grxClose')?.focus();
}
function close(){
 if(!root.classList.contains('open'))return;
 root.classList.remove('open');document.dispatchEvent(new CustomEvent('galrush:club-close'));document.querySelector('[data-grx-open-club]')?.focus();
}
function native(action){
 close();
 if(action==='wallet')$('walletButton')?.click();
 if(action==='competition'){window.GALRUSH_COMPETITIVE?.open?.();return}
 if(action==='season'){document.querySelector('[data-gr31-open]')?.click();return}
 if(action==='stats'){open('stats');return}
 if(action==='mainShop'){$('walletButton')?.click();setTimeout(()=>$('shopTab')?.click(),100)}
 if(action==='profile')$('profileButton')?.click();
 if(action==='rules')$('helpBtn')?.click();
 if(action==='quests'){$('profileButton')?.click();setTimeout(()=>$('profileQuests')?.scrollIntoView({behavior:prefs.reducedMotion?'auto':'smooth',block:'start'}),100)}
 if(action==='export'){$('profileButton')?.click();setTimeout(()=>$('exportProfileBtn')?.click(),100)}
 if(action==='import'){$('profileButton')?.click();setTimeout(()=>$('importProfileBtn')?.click(),100)}
 if(action==='reset'&&confirm('Вернуть стандартное оформление? Баланс, профиль и коллекция останутся без изменений.')){data={...data,equipped:{...base.equipped}};save();apply();render();notify('Стандартное оформление восстановлено.')}
}
function buy(id){
 const i=catalog.find(x=>x.id===id);if(!i)return;
 if(!data.owned.includes(id)){
  if(!window.GALRUSH_EXTENSION_API?.spendCoins?.(i.price)){alert('Недостаточно GAL COINS. Сыграй ещё партии или забери доступный ежедневный бонус.');return}
  data.owned.push(id)
 }
 data.equipped[i.group]=id;save();apply();render();notify('Предмет применён: '+i.name)
}
root.addEventListener('click',async e=>{
 const reward=e.target.closest('[data-yandex-reward]');
 if(reward){
  e.preventDefault();
  if(reward.disabled)return;
  reward.disabled=true;
  let granted=false;
  try{
   const result=await window.GALRUSH_ADS?.showRewardedAd?.({
    placement:'club-store',rewardAmount:30,
    onReward:()=>{granted=!!window.GALRUSH_EXTENSION_API?.grantCoins?.(30)}
   });
   if(granted)notify('Начислено 30 GAL COINS.');
   else if(result?.earned)notify('Просмотр засчитан, но награду не удалось начислить.');
   else notify('Просмотр не был засчитан. Награда не начислена.');
  }catch(error){notify('Не удалось запустить рекламное видео.')}
  render();
  return;
 }
 const yandexPurchase=e.target.closest('[data-yandex-purchase]');
 if(yandexPurchase){
  e.preventDefault();
  if(yandexPurchase.disabled)return;
  yandexPurchase.disabled=true;
  const result=await window.GALRUSH_PURCHASES?.purchase?.(yandexPurchase.dataset.yandexPurchase);
  if(result?.ok)notify(result.alreadyOwned?'Покупка уже активна.':'Покупка успешно оформлена.');
  else {
   const messages={
    'authentication-required':'Войди в аккаунт GAL RUSH, чтобы покупка сохранилась.',
    'backend-unavailable':'Сервис сохранения покупок временно недоступен.',
    'purchase-verification-not-configured':'Проверка покупок ещё не настроена владельцем игры.',
    'invalid_purchase_signature':'Не удалось проверить подпись покупки.',
    'purchase_token_already_used':'Этот платёж уже привязан к другому аккаунту.',
    'already_owned':'Этот товар уже куплен на другом аккаунте.',
    'entitlement-not-confirmed':'Покупка прошла, но доступ пока не подтверждён сервером.',
    'product-not-configured':'Товар пока не добавлен в Консоль Яндекс Игр.'
   };
   notify(messages[result?.reason]||'Покупка не завершена. Повтори попытку.');
  }
  render();
  return;
 }
 const t=e.target.closest('[data-tab]'),c=e.target.closest('[data-category]'),i=e.target.closest('[data-item]'),a=e.target.closest('[data-action]'),filter=e.target.closest('[data-store-filter]');
 if(t){activeTab=t.dataset.tab;render()}if(c){activeCategory=c.dataset.category;render()}if(filter){storeFilter=filter.dataset.storeFilter;render()}if(i)buy(i.dataset.item);if(a)native(a.dataset.action);if(e.target===root)close()
});
root.addEventListener('change',e=>{
 const check=e.target.closest('[data-pref]'),select=e.target.closest('[data-pref-select]');
 if(check){const key=check.dataset.pref;prefs[key]=!!check.checked}
 else if(select){prefs[select.dataset.prefSelect]=select.value}
 else return;
 apply();savePrefs();
 notify('Настройка сохранена.');
});
$('grxClose').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('open'))close()});
document.addEventListener('galrush:platform-ready',()=>{if(root.classList.contains('open')&&activeTab==='store')render()});
document.addEventListener('galrush:entitlements-updated',()=>{if(root.classList.contains('open'))render()});
window.GALRUSH_EXPANSION=Object.freeze({open,close,refresh:apply,getState:()=>({owned:[...data.owned],equipped:{...data.equipped},preferences:{...prefs}})});
document.addEventListener('click',e=>{
 if(!prefs.vibration||!('vibrate'in navigator)||!e.target.closest('button'))return;
 const duration=prefs.hapticLevel==='strong'?22:prefs.hapticLevel==='medium'?14:8;
 if(prefs.hapticLevel!=='off')navigator.vibrate(duration);
},{passive:true});
const toast=$('toast');if(toast&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{
 if(data.equipped.effect!=='effect_stars'&&data.equipped.effect!=='effect_pulse')return;
 const msg=(toast.textContent||'').toLowerCase();if(!prefs.reducedMotion&&(msg.includes('побед')||msg.includes('выиграл')||msg.includes('финиш'))){$('boardWrap')?.classList.add('grx-celebrate');setTimeout(()=>$('boardWrap')?.classList.remove('grx-celebrate'),1500)}
}).observe(toast,{childList:true,subtree:true,characterData:true,attributes:true});
apply();
})();