(() => {
'use strict';
if(window.GALRUSH_WEB_EXPERIENCE)return;
const KEY='galrush_web_preferences_v1';
const DEFAULTS={theme:'bright',sound:true,animations:true};
const THEMES={
bright:{bg:'#eef3fa',panel:'#fff',panel2:'#f7f9fd',text:'#1c2b42',muted:'#718099',line:'#dce5f0',accent:'#3978e8',accent2:'#74a8ff',board:'#dce8f6',cellA:'#f8fbff',cellB:'#dce7f4',wall:'#54718f',wallLight:'#a9c5e2',player:'#2e83f5',bot:'#ef6c67'},
dark:{bg:'#101722',panel:'#192433',panel2:'#202d3f',text:'#edf4ff',muted:'#9aa9bd',line:'#2b3b50',accent:'#6ea5ff',accent2:'#a2c6ff',board:'#1d2b3d',cellA:'#2c4057',cellB:'#23364b',wall:'#7897b9',wallLight:'#c5ddf6',player:'#55a6ff',bot:'#ff817b'},
blue:{bg:'#e7f2ff',panel:'#fff',panel2:'#f0f7ff',text:'#16365a',muted:'#6886a7',line:'#cbdff5',accent:'#176bd1',accent2:'#63b2ff',board:'#bcd9f5',cellA:'#e9f5ff',cellB:'#c9e2fb',wall:'#2f669d',wallLight:'#8cc8ff',player:'#087de0',bot:'#f0785d'},
red:{bg:'#f8eeee',panel:'#fff',panel2:'#fff6f5',text:'#42252a',muted:'#98747a',line:'#edd6d7',accent:'#c94751',accent2:'#f28c91',board:'#efd5d7',cellA:'#fff7f6',cellB:'#f0dfe0',wall:'#8e4650',wallLight:'#e6a3a8',player:'#d34c5b',bot:'#527fd7'}
};
const MODES={
race:{title:'Гонка снизу вверх',short:'Оба игрока стартуют рядом снизу и идут к верхнему краю.',goal:'Первым доберись до верхнего края поля.',player:{x:3,y:8},bot:{x:4,y:8}},
classic:{title:'Противоположные стороны',short:'Ты снизу, бот сверху. Каждый стремится к краю соперника.',goal:'Доберись до противоположного края раньше бота.',player:{x:4,y:8},bot:{x:4,y:0}},
center:{title:'Гонка к центру',short:'Ты снизу, бот сверху. Побеждает тот, кто первым займёт центр.',goal:'Первым займи центральную клетку поля.',player:{x:4,y:8},bot:{x:4,y:0}},
local:{title:'Дуэль · два игрока',short:'Два человека играют по очереди на одном устройстве.',goal:'Доберись до противоположного края первым.',player:{x:4,y:8},bot:{x:4,y:0}}
};
const LEVELS=[{id:'easy',name:'Лёгкая',hint:'Больше пространства для ошибок',pool:5},{id:'normal',name:'Средняя',hint:'Сбалансированная игра',pool:3},{id:'hard',name:'Сложная',hint:'Бот лучше перекрывает путь',pool:2},{id:'expert',name:'Эксперт',hint:'Бот выбирает сильнейший расчётный ход',pool:1}];
let settings=loadSettings(),selection={mode:'race',difficulty:'normal',obstacles:'limited'},step=1,game=null,paused=false,botTimer=0,canvas=null,ctx=null,metrics=null,audio=null;
function loadSettings(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return{theme:THEMES[v.theme]?v.theme:DEFAULTS.theme,sound:typeof v.sound==='boolean'?v.sound:DEFAULTS.sound,animations:typeof v.animations==='boolean'?v.animations:DEFAULTS.animations}}catch{return{...DEFAULTS}}}
function saveSettings(){try{localStorage.setItem(KEY,JSON.stringify(settings))}catch{}}
function el(s){return app.querySelector(s)}
function setTheme(){app.dataset.theme=settings.theme;app.dataset.animations=String(settings.animations);if(!settings.animations&&game)game.animation=null;app.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===settings.theme)));app.querySelectorAll('[data-pref]').forEach(b=>{const on=!!settings[b.dataset.pref];b.setAttribute('aria-pressed',String(on));const state=b.querySelector('[data-state]');if(state)state.textContent=on?'Вкл.':'Выкл.'})}
function applyOnlineRoom(row,userId){
 if(!row||!userId||!['playing','completed'].includes(row.status))return false;
 if(game?.mode==='online'&&game.online?.id===row.id&&Number(row.version)<Number(game.online.version||0))return false;
 const localIndex=row.host_user_id===userId?0:1,info=MODES.classic;
 game={mode:'online',difficulty:'normal',infinite:false,players:[{...info.player,walls:10,moves:0},{...info.bot,walls:10,moves:0}],walls:[],turn:0,action:'move',orientation:'h',status:'playing',online:{id:row.id,version:Number(row.version)||0,hostUserId:row.host_user_id,guestUserId:row.guest_user_id,localIndex,userId}};
 const actions=Array.isArray(row.game_state?.actions)?row.game_state.actions:[];
 for(const action of actions){
  const owner=action.player_id===row.host_user_id?0:1;
  if(action.type==='move'){
   const to=action.to||{};if(!validMoves(owner).some(p=>p.x===Number(to.x)&&p.y===Number(to.y)))return false;
   game.players[owner].x=Number(to.x);game.players[owner].y=Number(to.y);game.players[owner].moves++;
  }else if(action.type==='wall'){
   const center=action.center||{},orientation=action.orientation==='horizontal'?'h':action.orientation==='vertical'?'v':action.orientation;
   if(!placeWall(owner,Number(center.x),Number(center.y),orientation))return false;
  }else return false;
  game.turn=1-owner;
 }
 game.turn=row.turn_user_id===row.host_user_id?0:1;
 if(row.status==='completed')game.status='finished';
 paused=false;el('[data-online-modal]').hidden=true;el('[data-pause-modal]').hidden=true;el('[data-settings-modal]').hidden=true;showScreen('match');updateHud();
 requestAnimationFrame(()=>{resizeBoard();if(!metrics?.board)setTimeout(resizeBoard,60)});
 drawBoard();
 if(row.status==='completed'){const winner=row.winner_user_id===row.host_user_id?0:1;showGameResult(winner);}
 else setStatus(game.turn===localIndex?'Твой ход. Выбери ход или препятствие.':'Ход соперника. Ожидаем обновления…');
 return true;
}
function showScreen(name){app.dataset.screen=name;app.querySelectorAll('[data-screen]').forEach(n=>n.hidden=n.dataset.screen!==name);if(name==='match')requestAnimationFrame(resizeBoard)}
function modeCard(mode,icon,title,copy){return'<button class="gw-mode" type="button" data-mode-choice="'+mode+'" aria-pressed="'+(selection.mode===mode)+'"><span class="gw-mode-icon">'+icon+'</span><span class="gw-mode-copy"><b>'+title+'</b><small>'+copy+'</small></span><span class="gw-check" aria-hidden="true">✓</span></button>'}
function wizardMarkup(){
let body='';
if(step===1){body='<p class="gw-lead">Выбери, как будет проходить партия.</p><div class="gw-options">'+
modeCard('race','<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gw-race" x2="0" y2="1"><stop stop-color="#b9d8ff"/><stop offset="1" stop-color="#3978e8"/></linearGradient></defs><path d="M12 47 32 13l20 34Z" fill="url(#gw-race)" opacity=".22"/><circle cx="23" cy="42" r="8" fill="#3978e8"/><circle cx="41" cy="42" r="8" fill="#f07870"/><path d="M32 10v12m-5-5 5 5 5-5" fill="none" stroke="#3978e8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>','Гонка снизу вверх','Оба игрока рядом на нижней стороне. Цель — верхний край.')+
modeCard('classic','<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gw-classic" x2="0" y2="1"><stop stop-color="#f07870"/><stop offset="1" stop-color="#3978e8"/></linearGradient></defs><path d="M32 8v48" stroke="url(#gw-classic)" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 5"/><circle cx="32" cy="12" r="8" fill="#f07870"/><circle cx="32" cy="52" r="8" fill="#3978e8"/><path d="M22 30h20" stroke="#8195b1" stroke-width="4" stroke-linecap="round"/></svg>','Противоположные стороны','Ты снизу, бот сверху. Каждый стремится к краю соперника.')+
modeCard('center','<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="gw-center"><stop stop-color="#fff"/><stop offset=".35" stop-color="#8ec2ff"/><stop offset="1" stop-color="#3978e8"/></radialGradient></defs><circle cx="32" cy="32" r="23" fill="none" stroke="#9bb6d5" stroke-width="4" stroke-dasharray="3 4"/><circle cx="32" cy="32" r="10" fill="url(#gw-center)"/><path d="M32 4v13m0 30v13M4 32h13m30 0h13" stroke="#8195b1" stroke-width="3" stroke-linecap="round"/></svg>','Гонка к центру','Ты снизу, бот сверху. Побеждает тот, кто займёт центр.')+
modeCard('local','<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gw-local" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#80b5f8"/></linearGradient></defs><rect x="7" y="12" width="50" height="40" rx="9" fill="#3978e8" opacity=".16"/><circle cx="23" cy="32" r="8" fill="url(#gw-local)" stroke="#3978e8" stroke-width="2"/><circle cx="41" cy="32" r="8" fill="#ffb5af" stroke="#e66b65" stroke-width="2"/><path d="M14 20h36M14 44h36" stroke="#8ba8c9" stroke-width="2" stroke-linecap="round"/></svg>','Два игрока на одном устройстве','Играйте по очереди на одном телефоне. Без регистрации и интернета.')+'</div>'}
else if(step===2){body='<p class="gw-lead">Насколько сильным должен быть бот?</p><div class="gw-options gw-levels">'+LEVELS.map((v,i)=>'<button class="gw-level" type="button" data-difficulty-choice="'+v.id+'" aria-pressed="'+(selection.difficulty===v.id)+'"><span class="gw-level-number">0'+(i+1)+'</span><span><b>'+v.name+'</b><small>'+v.hint+'</small></span><span class="gw-check">✓</span></button>').join('')+'</div>'}
else{body='<p class="gw-lead">Выбери правила установки препятствий.</p><div class="gw-options"><button class="gw-obstacle" type="button" data-obstacle-choice="limited" aria-pressed="'+(selection.obstacles==='limited')+'"><span class="gw-obstacle-icon gw-obstacle-limited"><i></i><i></i><i></i></span><span><b>Ограниченные</b><small>У каждого игрока есть 10 препятствий.</small></span><span class="gw-check">✓</span></button><button class="gw-obstacle" type="button" data-obstacle-choice="infinite" aria-pressed="'+(selection.obstacles==='infinite')+'"><span class="gw-obstacle-icon gw-obstacle-infinite">∞</span><span><b>Бесконечные</b><small>Можно ставить препятствия без ограничения.</small></span><span class="gw-check">✓</span></button></div><div class="gw-rule-note"><span class="gw-rule-dot"></span><span>Путь к цели всегда должен оставаться открытым.</span></div>'}
const dots=[1,2,3].map(n=>'<span class="gw-step-dot '+(n===step?'active':n<step?'done':'')+'"></span>').join('');
return'<div class="gw-wizard-head"><button type="button" class="gw-back" data-back aria-label="Назад">←</button><div><small>НАСТРОЙКА ПАРТИИ · ШАГ '+step+' ИЗ 3</small><h2>'+(step===1?'Выбор режима':step===2?'Сложность бота':'Препятствия')+'</h2></div></div><div class="gw-progress">'+dots+'</div>'+body+'<div class="gw-wizard-actions">'+(step<3?'<button type="button" class="gw-primary" data-next>Далее <span>→</span></button>':'<button type="button" class="gw-primary" data-start-game>Начать игру <span>→</span></button>')+'<button type="button" class="gw-text-button" data-cancel>В главное меню</button></div>'
}
const app=document.createElement('main');app.id='galRushWebApp';
app.innerHTML=
'<section class="gw-screen gw-home" data-screen="home"><header class="gw-header"><div class="gw-brand"><span class="gw-brand-mark"><i></i><i></i><i></i></span><span><b>GAL RUSH</b><small>TACTICAL BOARD GAME</small></span></div><div class="gw-header-actions"><button class="gw-icon-button gw-store-trigger" type="button" data-open-store aria-label="Магазин" title="Магазин" hidden><svg viewBox="0 0 24 24"><path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg></button><button class="gw-icon-button" type="button" data-open-account aria-label="Аккаунт" title="Аккаунт"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg></button><button class="gw-icon-button" type="button" data-open-settings aria-label="Настройки"><svg viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 13.5 1.1.9-1.6 2.8-1.4-.5a7.8 7.8 0 0 1-1.6.9l-.2 1.5h-3.3l-.2-1.5a7.8 7.8 0 0 1-1.6-.9l-1.4.5-1.6-2.8 1.1-.9a7 7 0 0 1 0-1.8l-1.1-.9 1.6-2.8 1.4.5a7.8 7.8 0 0 1 1.6-.9l.2-1.5h3.3l.2 1.5a7.8 7.8 0 0 1 1.6.9l1.4-.5 1.6 2.8-1.1.9a7 7 0 0 1 0 1.8Z"/></svg></button></div></header><div class="gw-home-copy"><span class="gw-kicker">ТАКТИКА · ПЛАН · ПОБЕДА</span><h1>Каждый ход<br><em>имеет значение.</em></h1><p>Продумывай маршрут, ставь препятствия и опереди бота.</p></div><div class="gw-preview"><div class="gw-preview-top"><span>GAL RUSH ARENA</span><span class="gw-live"><i></i> ГОТОВ К ИГРЕ</span></div><div class="gw-preview-board"><div class="gw-preview-grid"></div><span class="gw-preview-ball one"></span><span class="gw-preview-ball two"></span><span class="gw-preview-wall"></span></div><div class="gw-preview-foot"><span>9 × 9</span><span>3 РЕЖИМА</span><span>4 УРОВНЯ ИИ</span></div></div><div class="gw-home-actions"><button class="gw-primary gw-play" type="button" data-open-wizard><span class="gw-play-icon">▶</span>Начать игру <span class="gw-arrow">→</span></button><button class="gw-secondary" type="button" data-open-settings><span>⚙</span>Настройки</button></div><div class="gw-home-quick"><button class="gw-quick-card" type="button" data-start-local><span class="gw-quick-icon gw-quick-local">♟</span><span><b>Дуэль рядом</b><small>Два игрока · одно устройство</small></span><i>›</i></button><button class="gw-quick-card" type="button" data-open-online><span class="gw-quick-icon gw-quick-online">◎</span><span><b>Онлайн с другом</b><small>Комната и код приглашения</small></span><i>›</i></button></div><p class="gw-footnote">Матч с ботом · локальная дуэль · онлайн-комнаты</p></section>'+
'<section class="gw-screen gw-wizard" data-screen="wizard" hidden><div id="gwWizardContent"></div></section>'+
'<section class="gw-screen gw-match" data-screen="match" hidden><header class="gw-match-header"><button class="gw-icon-button" type="button" data-pause aria-label="Пауза">Ⅱ</button><div class="gw-match-title"><small>GAL RUSH · МАТЧ</small><b data-match-mode></b></div><button class="gw-icon-button" type="button" data-match-settings aria-label="Настройки">⚙</button></header><div class="gw-score-row"><div class="gw-player-card active" data-player-card="0"><span class="gw-player-sphere blue"></span><span><b>ТЫ</b><small data-player-distance>До цели: —</small></span><strong data-player-walls>10</strong></div><div class="gw-turn-pill" data-turn-label>ТВОЙ ХОД</div><div class="gw-player-card" data-player-card="1"><span class="gw-player-sphere red"></span><span><b>БОТ</b><small data-bot-distance>До цели: —</small></span><strong data-bot-walls>10</strong></div></div><div class="gw-board-wrap"><canvas id="gwBoard" aria-label="Игровое поле GAL RUSH 9 на 9"></canvas></div><div class="gw-game-status" role="status" aria-live="polite" data-game-status>Выбери соседнюю клетку для хода.</div><div class="gw-game-controls"><div class="gw-control-main"><button class="gw-control active" type="button" data-action-mode="move"><span>↗</span>Ход</button><button class="gw-control" type="button" data-action-mode="wall"><span class="gw-wall-mini"></span>Препятствие</button></div><div class="gw-wall-tools" hidden><span>Направление</span><button type="button" data-orientation="h" aria-pressed="true">Горизонтально</button><button type="button" data-orientation="v" aria-pressed="false">Вертикально</button></div></div></section>'+
'<div class="gw-modal-layer" data-settings-modal hidden><section class="gw-modal" role="dialog" aria-modal="true" aria-labelledby="gwSettingsTitle"><header><div><small>ПЕРСОНАЛИЗАЦИЯ</small><h2 id="gwSettingsTitle">Настройки</h2></div><button class="gw-close" type="button" data-close-settings aria-label="Закрыть">×</button></header><div class="gw-settings-section"><b>ТЕМА ОФОРМЛЕНИЯ</b><div class="gw-theme-grid"><button type="button" data-theme-choice="bright"><i class="swatch bright"></i><span>Яркая</span></button><button type="button" data-theme-choice="dark"><i class="swatch dark"></i><span>Тёмная</span></button><button type="button" data-theme-choice="blue"><i class="swatch blue"></i><span>Синяя</span></button><button type="button" data-theme-choice="red"><i class="swatch red"></i><span>Красная</span></button></div></div><div class="gw-settings-section"><b>ЗВУК И АНИМАЦИИ</b><button class="gw-setting-row" type="button" data-pref="sound" aria-pressed="true"><span><strong>Звуки</strong><small>Звуковые эффекты игры</small></span><span class="gw-switch"><i></i></span><em data-state>Вкл.</em></button><button class="gw-setting-row" type="button" data-pref="animations" aria-pressed="true"><span><strong>Анимации</strong><small>Плавные переходы и эффекты</small></span><span class="gw-switch"><i></i></span><em data-state>Вкл.</em></button></div><footer><button class="gw-primary" type="button" data-close-settings>Готово</button></footer></section></div>'+
'<div class="gw-modal-layer" data-pause-modal hidden><section class="gw-modal gw-pause-modal" role="dialog" aria-modal="true" aria-labelledby="gwPauseTitle"><header><div><small>ПАРТИЯ ПРИОСТАНОВЛЕНА</small><h2 id="gwPauseTitle">Пауза</h2></div><button class="gw-close" type="button" data-resume aria-label="Продолжить">×</button></header><div class="gw-pause-actions"><button class="gw-primary" type="button" data-resume>Продолжить игру</button><button class="gw-secondary" type="button" data-match-settings>Настройки</button><button class="gw-text-button" type="button" data-exit-match>Выйти в меню</button></div></section></div>'+
'<div class="gw-modal-layer" data-result-modal hidden><section class="gw-modal gw-result-modal" role="dialog" aria-modal="true" aria-labelledby="gwResultTitle"><span class="gw-result-orb">✦</span><small>ПАРТИЯ ЗАВЕРШЕНА</small><h2 id="gwResultTitle">Победа!</h2><p data-result-copy></p><button class="gw-primary" type="button" data-restart>Играть ещё</button><button class="gw-text-button" type="button" data-exit-match>В главное меню</button></section></div>'+
'<div class="gw-modal-layer" data-store-modal hidden><section class="gw-modal gw-store-modal" role="dialog" aria-modal="true" aria-labelledby="gwStoreTitle"><header><div><small>ПОКУПКИ И ДОПОЛНИТЕЛЬНЫЕ ВОЗМОЖНОСТИ</small><h2 id="gwStoreTitle">Магазин GAL RUSH</h2></div><button class="gw-close" type="button" data-close-store aria-label="Закрыть">×</button></header><div class="gw-store-content" data-store-content></div><footer><button class="gw-secondary" type="button" data-close-store>Закрыть</button></footer></section></div>'+
'<div class="gw-modal-layer" data-account-modal hidden><section class="gw-modal gw-account-modal" role="dialog" aria-modal="true" aria-labelledby="gwAccountTitle"><header><div><small>ПРОФИЛЬ И СОХРАНЕНИЕ ПОКУПОК</small><h2 id="gwAccountTitle">Аккаунт GAL RUSH</h2></div><button class="gw-close" type="button" data-close-account aria-label="Закрыть">×</button></header><div class="gw-account-content" data-account-content></div></section></div>'+
'<div class="gw-modal-layer" data-online-modal hidden><section class="gw-modal gw-online-modal" role="dialog" aria-modal="true" aria-labelledby="gwOnlineTitle"><header><div><small>СЕТЕВАЯ ДУЭЛЬ</small><h2 id="gwOnlineTitle">Онлайн с другом</h2></div><button class="gw-close" type="button" data-close-online aria-label="Закрыть">×</button></header><div class="gw-online-content" data-online-content></div></section></div>';
const style=document.createElement('style');style.id='gal-rush-web-experience-style';
style.textContent=`
#grV2{display:none!important}
#galRushWebApp{--gw-bg:#eef3fa;--gw-panel:#fff;--gw-panel2:#f7f9fd;--gw-text:#1c2b42;--gw-muted:#718099;--gw-line:#dce5f0;--gw-accent:#3978e8;--gw-accent2:#74a8ff;position:fixed;inset:0;z-index:2147483000;overflow:auto;background:var(--gw-bg);color:var(--gw-text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;overscroll-behavior:contain}
#galRushWebApp[data-theme="dark"]{--gw-bg:#101722;--gw-panel:#192433;--gw-panel2:#202d3f;--gw-text:#edf4ff;--gw-muted:#9aa9bd;--gw-line:#2b3b50;--gw-accent:#6ea5ff;--gw-accent2:#a2c6ff}
#galRushWebApp[data-theme="blue"]{--gw-bg:#e7f2ff;--gw-panel:#fff;--gw-panel2:#f0f7ff;--gw-text:#16365a;--gw-muted:#6886a7;--gw-line:#cbdff5;--gw-accent:#176bd1;--gw-accent2:#63b2ff}
#galRushWebApp[data-theme="red"]{--gw-bg:#f8eeee;--gw-panel:#fff;--gw-panel2:#fff6f5;--gw-text:#42252a;--gw-muted:#98747a;--gw-line:#edd6d7;--gw-accent:#c94751;--gw-accent2:#f28c91}
#galRushWebApp *{box-sizing:border-box}#galRushWebApp button{font:inherit;cursor:pointer}#galRushWebApp button:focus-visible{outline:3px solid var(--gw-accent2);outline-offset:3px}#galRushWebApp [hidden]{display:none!important}
#galRushWebApp .gw-screen{width:min(100%,760px);min-height:100dvh;margin:0 auto;padding:calc(18px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column}
#galRushWebApp .gw-header{display:flex;align-items:center;justify-content:space-between}#galRushWebApp .gw-brand{display:flex;align-items:center;gap:12px}
#galRushWebApp .gw-brand-mark{width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:3px;background:linear-gradient(145deg,var(--gw-accent2),var(--gw-accent));box-shadow:0 7px 16px #2469dd35,inset 0 1px 2px #ffffff90;transform:perspective(70px) rotateX(7deg)}
#galRushWebApp .gw-brand-mark i{display:block;width:6px;border-radius:5px;background:linear-gradient(180deg,#fff,#d5e6ff);box-shadow:0 2px 3px #102e5b55}#galRushWebApp .gw-brand-mark i:nth-child(1){height:15px}#galRushWebApp .gw-brand-mark i:nth-child(2){height:24px}#galRushWebApp .gw-brand-mark i:nth-child(3){height:18px}
#galRushWebApp .gw-brand b{display:block;font-size:19px;line-height:1;font-weight:950;letter-spacing:-.7px}#galRushWebApp .gw-brand small{display:block;margin-top:5px;color:var(--gw-muted);font-size:9px;font-weight:850;letter-spacing:1.6px}
#galRushWebApp .gw-icon-button{width:42px;height:42px;border:1px solid var(--gw-line);border-radius:14px;background:var(--gw-panel);color:var(--gw-text);display:grid;place-items:center;font-size:20px;box-shadow:0 4px 12px #16395b0c}
#galRushWebApp .gw-icon-button svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#galRushWebApp .gw-home-copy{padding:42px 2px 24px}#galRushWebApp .gw-kicker{font-size:10px;font-weight:900;letter-spacing:1.8px;color:var(--gw-accent)}
#galRushWebApp h1{margin:12px 0 10px;font-size:clamp(34px,8vw,52px);line-height:1.02;letter-spacing:-2px;font-weight:950}#galRushWebApp h1 em{font-style:normal;color:var(--gw-accent)}
#galRushWebApp .gw-home-copy p,.gw-lead{margin:0;color:var(--gw-muted);font-size:14px;line-height:1.55}
#galRushWebApp .gw-preview{padding:15px;border:1px solid var(--gw-line);border-radius:23px;background:var(--gw-panel);box-shadow:0 16px 35px #173a6010}
#galRushWebApp .gw-preview-top,.gw-preview-foot{display:flex;justify-content:space-between;align-items:center;color:var(--gw-muted);font-size:9px;font-weight:900;letter-spacing:1px}
#galRushWebApp .gw-live{display:flex;align-items:center;gap:6px;color:#26956d}#galRushWebApp .gw-live i,.gw-rule-dot{width:6px;height:6px;border-radius:50%;background:#32b982;box-shadow:0 0 0 4px #32b98220}
#galRushWebApp .gw-preview-board{position:relative;width:min(100%,250px);aspect-ratio:1;margin:14px auto 12px;padding:8px;border-radius:18px;background:linear-gradient(145deg,#fff,#c8d8eb);box-shadow:0 11px 20px #25486d20,inset 0 1px 2px #fff}
#galRushWebApp .gw-preview-grid{width:100%;height:100%;border-radius:12px;background:repeating-linear-gradient(90deg,transparent 0 calc(11.111% - 1px),#7894b522 calc(11.111% - 1px) 11.111%),repeating-linear-gradient(0deg,transparent 0 calc(11.111% - 1px),#7894b522 calc(11.111% - 1px) 11.111%),linear-gradient(145deg,#f6faff,#d8e6f5)}
#galRushWebApp .gw-preview-ball{position:absolute;width:18px;height:18px;border-radius:50%;box-shadow:0 5px 7px #183a5b55,inset -3px -4px 5px #102e5b40}
#galRushWebApp .gw-preview-ball.one{left:32%;bottom:18%;background:radial-gradient(circle at 30% 25%,#fff 0 7%,#9bd0ff 17%,#2d80ee 62%,#1450a7)}
#galRushWebApp .gw-preview-ball.two{right:32%;bottom:18%;background:radial-gradient(circle at 30% 25%,#fff 0 7%,#ffc3bc 17%,#e96861 62%,#9e3037)}
#galRushWebApp .gw-preview-wall{position:absolute;left:45%;top:48%;width:23%;height:9px;border-radius:5px;background:linear-gradient(180deg,#d9e8f7,#6f8eae 65%,#3f5b7a);box-shadow:0 5px 5px #183a5b50;transform:rotate(-18deg);border:1px solid #fff9}
#galRushWebApp .gw-preview-foot{font-size:9px}
#galRushWebApp .gw-home-actions{display:grid;gap:10px;margin-top:22px}#galRushWebApp .gw-primary,#galRushWebApp .gw-secondary{min-height:54px;border:0;border-radius:16px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:10px}
#galRushWebApp .gw-primary{background:linear-gradient(135deg,var(--gw-accent2),var(--gw-accent));color:#fff;box-shadow:0 9px 18px color-mix(in srgb,var(--gw-accent) 25%,transparent),inset 0 1px 1px #ffffff80}
#galRushWebApp .gw-play{font-size:16px;padding-left:18px}#galRushWebApp .gw-play-icon{font-size:12px}#galRushWebApp .gw-arrow{margin-left:auto;margin-right:15px;font-size:21px}
#galRushWebApp .gw-secondary{background:var(--gw-panel);color:var(--gw-text);border:1px solid var(--gw-line)}#galRushWebApp .gw-footnote{text-align:center;color:var(--gw-muted);font-size:11px;margin:17px 0 0}
#galRushWebApp .gw-wizard-head{display:flex;align-items:center;gap:14px}#galRushWebApp .gw-back{width:42px;height:42px;border:1px solid var(--gw-line);border-radius:14px;background:var(--gw-panel);color:var(--gw-text);font-size:23px}
#galRushWebApp .gw-wizard-head small,#galRushWebApp .gw-match-title small{color:var(--gw-muted);font-size:9px;font-weight:900;letter-spacing:1.2px}#galRushWebApp .gw-wizard-head h2{margin:3px 0 0;font-size:22px;letter-spacing:-.6px}
#galRushWebApp .gw-progress{display:flex;gap:7px;margin:23px 0 18px}#galRushWebApp .gw-step-dot{height:5px;flex:1;border-radius:5px;background:var(--gw-line)}#galRushWebApp .gw-step-dot.active,#galRushWebApp .gw-step-dot.done{background:var(--gw-accent)}
#galRushWebApp .gw-lead{margin:0 0 15px}#galRushWebApp .gw-options{display:grid;gap:10px}
#galRushWebApp .gw-mode,#galRushWebApp .gw-level,#galRushWebApp .gw-obstacle{width:100%;min-height:78px;padding:12px;display:flex;align-items:center;gap:12px;text-align:left;border:1px solid var(--gw-line);border-radius:17px;background:var(--gw-panel);color:var(--gw-text);box-shadow:0 5px 14px #183b5a08;transition:transform .16s ease,border-color .16s ease,box-shadow .16s ease}
#galRushWebApp .gw-mode[aria-pressed=true],#galRushWebApp .gw-level[aria-pressed=true],#galRushWebApp .gw-obstacle[aria-pressed=true]{border-color:var(--gw-accent);box-shadow:inset 0 0 0 1px var(--gw-accent),0 7px 18px #2469dd16;background:var(--gw-panel2)}
#galRushWebApp .gw-mode:active,#galRushWebApp .gw-level:active,#galRushWebApp .gw-obstacle:active{transform:scale(.99)}
#galRushWebApp .gw-mode-icon{width:48px;height:48px;flex:none;border-radius:15px;display:grid;place-items:center;background:var(--gw-panel2);box-shadow:inset 0 1px 2px #ffffff80,0 4px 8px #183b5a10}#galRushWebApp .gw-mode-icon svg{width:42px;height:42px;filter:drop-shadow(0 3px 2px #1c3e6025)}
#galRushWebApp .gw-mode-copy,#galRushWebApp .gw-level>span:nth-child(2),#galRushWebApp .gw-obstacle>span:nth-child(2){min-width:0;flex:1}
#galRushWebApp .gw-mode-copy b,#galRushWebApp .gw-level b,#galRushWebApp .gw-obstacle b{display:block;font-size:14px;font-weight:900}
#galRushWebApp .gw-mode-copy small,#galRushWebApp .gw-level small,#galRushWebApp .gw-obstacle small{display:block;margin-top:4px;color:var(--gw-muted);font-size:11px;line-height:1.35}
#galRushWebApp .gw-check{width:22px;height:22px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--gw-accent);color:#fff;font-size:12px;opacity:0;transform:scale(.7)}#galRushWebApp [aria-pressed=true] .gw-check{opacity:1;transform:scale(1)}
#galRushWebApp .gw-level-number{width:42px;height:42px;display:grid;place-items:center;border-radius:13px;background:var(--gw-panel2);color:var(--gw-accent);font-weight:950}
#galRushWebApp .gw-obstacle-icon{width:48px;height:48px;flex:none;border-radius:15px;background:var(--gw-panel2);display:flex;align-items:center;justify-content:center;gap:3px;box-shadow:inset 0 1px 2px #ffffff90,0 4px 8px #183b5a10}
#galRushWebApp .gw-obstacle-limited i{width:7px;height:24px;border-radius:3px;background:linear-gradient(180deg,#fff,var(--gw-accent),#164a9c);box-shadow:0 3px 3px #173a6055;transform:skewY(-12deg)}#galRushWebApp .gw-obstacle-infinite{font-size:35px;font-weight:900;color:var(--gw-accent)}
#galRushWebApp .gw-rule-note{display:flex;align-items:center;gap:10px;margin-top:16px;padding:12px 14px;border-radius:13px;background:var(--gw-panel2);color:var(--gw-muted);font-size:11px}
#galRushWebApp .gw-wizard-actions{margin-top:auto;padding-top:24px;display:grid;gap:9px}#galRushWebApp .gw-text-button{min-height:42px;border:0;background:transparent;color:var(--gw-muted);font-size:12px;font-weight:800}
#galRushWebApp .gw-match{gap:10px}#galRushWebApp .gw-match-header{display:flex;align-items:center;justify-content:space-between;gap:10px}#galRushWebApp .gw-match-title{text-align:center;flex:1;min-width:0}#galRushWebApp .gw-match-title b{display:block;font-size:13px;margin-top:3px}
#galRushWebApp .gw-score-row{display:flex;align-items:center;justify-content:space-between;gap:6px}#galRushWebApp .gw-player-card{flex:1;min-width:0;display:flex;align-items:center;gap:7px;padding:8px;border:1px solid var(--gw-line);border-radius:14px;background:var(--gw-panel);opacity:.65}#galRushWebApp .gw-player-card.active{opacity:1;border-color:var(--gw-accent);box-shadow:0 4px 12px #245a9c12}
#galRushWebApp .gw-player-card b{display:block;font-size:10px}#galRushWebApp .gw-player-card small{display:block;color:var(--gw-muted);font-size:9px;white-space:nowrap}#galRushWebApp .gw-player-card strong{margin-left:auto;font-size:12px}
#galRushWebApp .gw-player-sphere{width:19px;height:19px;flex:none;border-radius:50%;box-shadow:0 3px 4px #102c4c55,inset -3px -3px 4px #102c4c44}
#galRushWebApp .gw-player-sphere.blue{background:radial-gradient(circle at 30% 24%,#fff 0 6%,#a7d6ff 16%,#3188f0 63%,#164b9c)}#galRushWebApp .gw-player-sphere.red{background:radial-gradient(circle at 30% 24%,#fff 0 6%,#ffd1cb 16%,#ee7068 63%,#a4363c)}
#galRushWebApp .gw-turn-pill{flex:none;padding:7px 9px;border-radius:10px;background:var(--gw-panel2);color:var(--gw-accent);font-size:8px;font-weight:950;letter-spacing:.5px}
#galRushWebApp .gw-board-wrap{position:relative;width:min(100%,min(520px,calc(100dvh - 300px)));aspect-ratio:1;margin:0 auto;border-radius:22px;background:linear-gradient(145deg,var(--gw-panel),var(--gw-panel2));border:1px solid var(--gw-line);padding:6px;box-shadow:0 15px 32px #14395d16,inset 0 1px 1px #ffffffaa}
#galRushWebApp #gwBoard{display:block;width:100%;height:100%;touch-action:manipulation;border-radius:17px}
#galRushWebApp .gw-game-status{min-height:18px;text-align:center;color:var(--gw-muted);font-size:11px;line-height:1.4}
#galRushWebApp .gw-game-controls{display:grid;gap:8px;margin-top:auto}#galRushWebApp .gw-control-main{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#galRushWebApp .gw-control{min-height:44px;border:1px solid var(--gw-line);border-radius:13px;background:var(--gw-panel);color:var(--gw-text);font-size:12px;font-weight:850}#galRushWebApp .gw-control.active{background:var(--gw-accent);border-color:var(--gw-accent);color:#fff}
#galRushWebApp .gw-control>span{margin-right:6px}#galRushWebApp .gw-wall-mini{display:inline-block;width:16px;height:7px;border-radius:3px;background:linear-gradient(180deg,#fff,#7596b7 55%,#35516e);box-shadow:0 2px 2px #183b5a55;transform:skewY(-12deg)}
#galRushWebApp .gw-wall-tools{display:flex;align-items:center;justify-content:center;gap:6px;color:var(--gw-muted);font-size:10px}#galRushWebApp .gw-wall-tools button{border:1px solid var(--gw-line);border-radius:10px;background:var(--gw-panel);color:var(--gw-text);padding:7px 9px;font-size:10px}#galRushWebApp .gw-wall-tools button[aria-pressed=true]{border-color:var(--gw-accent);color:var(--gw-accent);background:var(--gw-panel2)}
#galRushWebApp .gw-modal-layer{position:fixed;inset:0;z-index:10;display:grid;place-items:center;padding:18px;background:#0b1524a8;backdrop-filter:blur(8px)}
#galRushWebApp .gw-modal{width:min(100%,440px);max-height:min(90dvh,720px);overflow:auto;border:1px solid var(--gw-line);border-radius:23px;background:var(--gw-panel);color:var(--gw-text);padding:20px;box-shadow:0 24px 70px #0005}
#galRushWebApp .gw-modal>header{display:flex;align-items:flex-start;justify-content:space-between}#galRushWebApp .gw-modal header small{font-size:9px;letter-spacing:1.4px;font-weight:900;color:var(--gw-muted)}#galRushWebApp .gw-modal h2{margin:4px 0 0;font-size:24px;letter-spacing:-.7px}
#galRushWebApp .gw-close{width:34px;height:34px;border:1px solid var(--gw-line);border-radius:11px;background:var(--gw-panel2);color:var(--gw-text);font-size:21px}
#galRushWebApp .gw-settings-section{margin-top:22px}#galRushWebApp .gw-settings-section>b{display:block;margin-bottom:11px;color:var(--gw-muted);font-size:9px;letter-spacing:1.2px}
#galRushWebApp .gw-theme-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#galRushWebApp .gw-theme-grid button{padding:8px 3px;border:1px solid var(--gw-line);border-radius:13px;background:var(--gw-panel2);color:var(--gw-text);font-size:10px;font-weight:850}#galRushWebApp .gw-theme-grid button[aria-pressed=true]{border:2px solid var(--gw-accent);padding:7px 2px}
#galRushWebApp .swatch{display:block;width:100%;height:28px;margin-bottom:6px;border-radius:8px;box-shadow:inset 0 1px 2px #fff9,0 2px 4px #0002}#galRushWebApp .swatch.bright{background:linear-gradient(135deg,#fff,#b8cce5)}#galRushWebApp .swatch.dark{background:linear-gradient(135deg,#33465f,#101722)}#galRushWebApp .swatch.blue{background:linear-gradient(135deg,#a9d8ff,#176bd1)}#galRushWebApp .swatch.red{background:linear-gradient(135deg,#ffc6c6,#c94751)}
#galRushWebApp .gw-setting-row{width:100%;display:flex;align-items:center;gap:10px;padding:12px 0;border:0;border-bottom:1px solid var(--gw-line);background:transparent;color:var(--gw-text);text-align:left}#galRushWebApp .gw-setting-row>span:first-child{flex:1}#galRushWebApp .gw-setting-row strong{display:block;font-size:13px}#galRushWebApp .gw-setting-row small{display:block;margin-top:3px;color:var(--gw-muted);font-size:10px}#galRushWebApp .gw-setting-row em{font-style:normal;font-size:10px;color:var(--gw-muted)}
#galRushWebApp .gw-switch{width:38px;height:22px;border-radius:20px;background:var(--gw-line);padding:3px;transition:background .15s}#galRushWebApp .gw-switch i{display:block;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0003;transition:transform .15s}#galRushWebApp .gw-setting-row[aria-pressed=true] .gw-switch{background:var(--gw-accent)}#galRushWebApp .gw-setting-row[aria-pressed=true] .gw-switch i{transform:translateX(16px)}
#galRushWebApp .gw-modal footer{margin-top:22px}#galRushWebApp .gw-modal footer .gw-primary{width:100%}#galRushWebApp .gw-pause-actions{display:grid;gap:9px;margin-top:22px}#galRushWebApp .gw-pause-actions .gw-secondary{width:100%}
#galRushWebApp .gw-result-modal{text-align:center}#galRushWebApp .gw-result-orb{display:grid;place-items:center;width:60px;height:60px;margin:0 auto 12px;border-radius:20px;background:linear-gradient(145deg,var(--gw-accent2),var(--gw-accent));color:#fff;font-size:27px;box-shadow:0 9px 20px #2469dd35}#galRushWebApp .gw-result-modal>small{font-size:9px;letter-spacing:1.4px;color:var(--gw-muted);font-weight:900}#galRushWebApp .gw-result-modal h2{font-size:30px}#galRushWebApp .gw-result-modal p{color:var(--gw-muted);font-size:12px;line-height:1.5}#galRushWebApp .gw-result-modal .gw-primary{width:100%;margin-top:18px}#galRushWebApp .gw-result-modal .gw-text-button{width:100%;margin-top:6px}
#galRushWebApp[data-animations="false"] *,#galRushWebApp[data-animations="false"] *:before,#galRushWebApp[data-animations="false"] *:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
@media(min-width:650px){#galRushWebApp .gw-home{justify-content:center}#galRushWebApp .gw-home-copy{padding-top:30px}#galRushWebApp .gw-home-actions{grid-template-columns:1.4fr 1fr}#galRushWebApp .gw-footnote{margin-bottom:8px}}
@media(max-width:390px){#galRushWebApp .gw-screen{padding-left:12px;padding-right:12px}#galRushWebApp .gw-home-copy{padding-top:30px}#galRushWebApp .gw-board-wrap{width:min(100%,calc(100dvh - 310px));padding:4px}#galRushWebApp .gw-player-card{padding:6px;gap:5px}#galRushWebApp .gw-player-card small{font-size:8px}#galRushWebApp .gw-turn-pill{padding:6px;font-size:7px}}
@media(prefers-reduced-motion:reduce){#galRushWebApp *,#galRushWebApp *:before,#galRushWebApp *:after{animation:none!important;transition:none!important}}
`;

style.textContent += `
#galRushWebApp .gw-header-actions{display:flex;align-items:center;gap:8px}
#galRushWebApp .gw-store-trigger svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#galRushWebApp .gw-store-content{display:grid;gap:11px;margin-top:18px}
#galRushWebApp .gw-store-account{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--gw-line);border-radius:15px;background:var(--gw-panel2)}
#galRushWebApp .gw-store-account-copy{flex:1;min-width:0}
#galRushWebApp .gw-store-account b{display:block;font-size:12px}
#galRushWebApp .gw-store-account small{display:block;margin-top:3px;color:var(--gw-muted);font-size:10px;line-height:1.4}
#galRushWebApp .gw-store-account button{min-height:36px;padding:0 12px;border:0;border-radius:10px;background:var(--gw-accent);color:#fff;font-size:10px;font-weight:900}
#galRushWebApp .gw-store-product{padding:14px;border:1px solid var(--gw-line);border-radius:16px;background:var(--gw-panel);box-shadow:0 5px 14px #183b5a08}
#galRushWebApp .gw-store-product-top{display:flex;align-items:center;gap:10px}
#galRushWebApp .gw-store-product-icon{width:38px;height:38px;display:grid;place-items:center;flex:none;border-radius:12px;background:var(--gw-panel2);color:var(--gw-accent);font-size:19px}
#galRushWebApp .gw-store-product-copy{flex:1;min-width:0}
#galRushWebApp .gw-store-product h3{margin:0;font-size:13px;font-weight:950}
#galRushWebApp .gw-store-product p{margin:7px 0 0;color:var(--gw-muted);font-size:10px;line-height:1.5}
#galRushWebApp .gw-store-product .gw-store-buy{width:100%;min-height:42px;margin-top:12px;border:0;border-radius:12px;background:linear-gradient(135deg,var(--gw-accent2),var(--gw-accent));color:#fff;font-size:11px;font-weight:950}
#galRushWebApp .gw-store-product .gw-store-buy:disabled{background:var(--gw-panel2);border:1px solid var(--gw-line);color:var(--gw-muted);cursor:not-allowed}
#galRushWebApp .gw-store-message{padding:10px 12px;border-radius:12px;background:var(--gw-panel2);color:var(--gw-muted);font-size:10px;line-height:1.45}
#galRushWebApp .gw-store-message[data-tone="error"]{background:#fff0ef;color:#a33b37}
#galRushWebApp .gw-store-message[data-tone="success"]{background:#eaf8f1;color:#18734e}
#galRushWebApp .gw-store-legal{margin:0;color:var(--gw-muted);font-size:9px;line-height:1.5}
#galRushWebApp .gw-store-modal footer{display:grid;grid-template-columns:1fr}
#galRushWebApp .gw-store-modal footer .gw-secondary{width:100%}
@media(max-width:390px){#galRushWebApp .gw-store-modal{padding:15px}#galRushWebApp .gw-store-account{align-items:flex-start;flex-wrap:wrap}#galRushWebApp .gw-store-account button{margin-left:48px}}
`;
style.textContent += `
#galRushWebApp .gw-home-actions{grid-template-columns:1.35fr .85fr;gap:9px}
#galRushWebApp .gw-home-quick{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px}
#galRushWebApp .gw-quick-card{display:flex;align-items:center;gap:9px;min-width:0;padding:11px 9px;border:1px solid var(--gw-line);border-radius:16px;background:linear-gradient(145deg,var(--gw-panel),var(--gw-panel2));color:var(--gw-text);text-align:left;box-shadow:0 7px 16px #183b5a10,inset 0 1px 1px #fff}
#galRushWebApp .gw-quick-icon{width:37px;height:37px;display:grid;place-items:center;flex:none;border-radius:12px;color:#fff;font-size:18px;font-weight:950;box-shadow:inset 0 1px 2px #ffffff90,0 5px 9px #132f5140}
#galRushWebApp .gw-quick-local{background:linear-gradient(145deg,#8bc1ff,#3479e6)}
#galRushWebApp .gw-quick-online{background:linear-gradient(145deg,#9e91ff,#6356d9)}
#galRushWebApp .gw-quick-card b{display:block;font-size:11px;font-weight:950}
#galRushWebApp .gw-quick-card small{display:block;margin-top:3px;color:var(--gw-muted);font-size:8px;line-height:1.3}
#galRushWebApp .gw-quick-card i{margin-left:auto;color:var(--gw-muted);font-size:20px;font-style:normal}
#galRushWebApp .gw-account-content,#galRushWebApp .gw-online-content{display:grid;gap:12px;margin-top:18px}
#galRushWebApp .gw-form-field{display:grid;gap:6px}
#galRushWebApp .gw-form-field label{font-size:9px;letter-spacing:1px;font-weight:950;color:var(--gw-muted)}
#galRushWebApp .gw-form-field input{width:100%;min-height:45px;padding:0 13px;border:1px solid var(--gw-line);border-radius:12px;background:var(--gw-panel2);color:var(--gw-text);font:inherit;font-size:13px;outline:none}
#galRushWebApp .gw-form-field input:focus{border-color:var(--gw-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--gw-accent) 15%,transparent)}
#galRushWebApp .gw-account-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;border-radius:13px;background:var(--gw-panel2)}
#galRushWebApp .gw-account-tabs button{min-height:36px;border:0;border-radius:10px;background:transparent;color:var(--gw-muted);font-size:11px;font-weight:900}
#galRushWebApp .gw-account-tabs button.active{background:var(--gw-panel);color:var(--gw-accent);box-shadow:0 3px 8px #183b5a14}
#galRushWebApp .gw-account-submit{width:100%;min-height:47px;border:0;border-radius:13px;background:linear-gradient(135deg,var(--gw-accent2),var(--gw-accent));color:#fff;font-size:12px;font-weight:950;box-shadow:0 8px 18px #1a5ac22b,inset 0 1px 1px #fff8}
#galRushWebApp .gw-account-secondary{width:100%;min-height:42px;border:1px solid var(--gw-line);border-radius:12px;background:var(--gw-panel2);color:var(--gw-text);font-size:11px;font-weight:850}
#galRushWebApp .gw-account-note{padding:10px 12px;border-radius:12px;background:var(--gw-panel2);color:var(--gw-muted);font-size:10px;line-height:1.5}
#galRushWebApp .gw-account-message{padding:11px 12px;border:1px solid var(--gw-line);border-radius:12px;background:var(--gw-panel2);color:var(--gw-muted);font-size:10px;line-height:1.5}
#galRushWebApp .gw-account-message[data-tone="error"]{background:#fff0ef;color:#a33b37;border-color:#f3d4d1}
#galRushWebApp .gw-account-message[data-tone="success"]{background:#eaf8f1;color:#18734e;border-color:#ccebdc}
#galRushWebApp .gw-online-room-code{padding:17px;border-radius:17px;background:linear-gradient(140deg,#1d3966,#357bd4);color:#fff;text-align:center;box-shadow:0 12px 25px #174c8d33}
#galRushWebApp .gw-online-room-code small{display:block;color:#d4e5ff;font-size:9px;font-weight:900;letter-spacing:1.5px}
#galRushWebApp .gw-online-room-code strong{display:block;margin:7px 0;font-size:31px;letter-spacing:5px}
#galRushWebApp .gw-online-room-code p{margin:0;color:#d4e5ff;font-size:10px;line-height:1.45}
#galRushWebApp .gw-online-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#galRushWebApp .gw-online-actions button{min-height:43px;border:0;border-radius:12px;background:var(--gw-accent);color:#fff;font-size:10px;font-weight:900}
#galRushWebApp .gw-online-actions button.secondary{background:var(--gw-panel2);border:1px solid var(--gw-line);color:var(--gw-text)}
#galRushWebApp .gw-online-status{padding:10px 12px;border-radius:12px;background:var(--gw-panel2);color:var(--gw-muted);font-size:10px;line-height:1.45}
#galRushWebApp .gw-online-room-code+ .gw-online-actions button{min-width:0}
#galRushWebApp .gw-modal-layer{z-index:20}
#galRushWebApp .gw-modal-layer[data-account-modal],#galRushWebApp .gw-modal-layer[data-online-modal]{z-index:22}
@media(max-width:390px){#galRushWebApp .gw-home-quick{gap:7px}#galRushWebApp .gw-quick-card{padding:9px 7px;gap:7px}#galRushWebApp .gw-quick-icon{width:33px;height:33px}#galRushWebApp .gw-quick-card b{font-size:10px}}
`;
document.head.appendChild(style);document.body.appendChild(app);

canvas=el('#gwBoard');ctx=canvas.getContext('2d');setTheme();
const storeTrigger=el('[data-open-store]');
if(storeTrigger && window.GALRUSH_PLATFORM?.target==='yandex-games') storeTrigger.hidden=false;

function escapeStoreText(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function storeProductMarkup(key,title,description,icon){
 const api=window.GALRUSH_PURCHASES,platform=window.GALRUSH_PLATFORM||{};
 const owned=!!api?.has?.(key),signed=!!api?.isAuthenticated?.()||!!window.GALRUSH_SOCIAL?.getAuthState?.().user;
 const product=api?.getProduct?.(key);
 let label='ПОДКЛЮЧАЕМ КАТАЛОГ…',disabled=true;
 if(owned) label='КУПЛЕНО';
 else if(platform.paymentsReady && (!api?.isAvailable?.(key)||!product)) label='ТОВАР НЕ НАЙДЕН';
 else if(platform.paymentsReady && product){label=signed?'КУПИТЬ'+(product.price?' · '+escapeStoreText(product.price):''):'ВОЙТИ ДЛЯ ПОКУПКИ';disabled=false;}
 return '<article class="gw-store-product"><div class="gw-store-product-top"><span class="gw-store-product-icon">'+icon+'</span><span class="gw-store-product-copy"><h3>'+title+'</h3></span></div><p>'+description+'</p><button class="gw-store-buy" type="button" data-store-buy="'+key+'" '+(disabled?'disabled':'')+'>'+label+'</button></article>';
}
function renderStore(){
 const content=el('[data-store-content]');if(!content)return;
 const platform=window.GALRUSH_PLATFORM||{},api=window.GALRUSH_PURCHASES;
 const signed=!!api?.isAuthenticated?.()||!!window.GALRUSH_SOCIAL?.getAuthState?.().user;
 const status=platform.paymentsReady
  ? (signed?'Аккаунт GAL RUSH подключён. Покупки будут привязаны к нему.':'Войдите или создайте аккаунт GAL RUSH, чтобы покупки сохранялись и восстанавливались.')
  : (platform.ready?'Платёжный каталог Яндекс Игр ещё загружается.':'Ожидаем подключения SDK Яндекс Игр.');
 const button=signed?'':'<button type="button" data-open-account-store>Войти</button>';
 const platformNote=platform.paymentsReady?'Каталог Яндекс Игр подключён. Цены загружаются из карточки игры.':'Покупки появятся после подключения платёжного каталога и публикации товаров в Консоли.';
 const productCards=[
  storeProductMarkup('no_ads','Без межматчевой рекламы','Отключает полноэкранную рекламу, которую сама игра показывает между партиями. Стартовая реклама Яндекса, баннеры и добровольное видео остаются.','◈'),
  storeProductMarkup('season_pass','Премиум-пропуск сезона 1','Открывает премиальную дорожку наград первого сезона из 30 уровней. Бесплатные награды остаются доступны.','♛')
 ].join('');
 const rewardedReady=!!platform.adsReady&&typeof window.GALRUSH_ADS?.showRewardedAd==='function';
 const rewardCard='<article class="gw-store-product"><div class="gw-store-product-top"><span class="gw-store-product-icon">▶</span><span class="gw-store-product-copy"><h3>Бонус за видео</h3></span></div><p>Посмотри добровольную рекламу и получи 30 GAL COINS. Монеты начисляются только после подтверждения просмотра Яндексом.</p><button class="gw-store-buy" type="button" data-store-rewarded '+(rewardedReady?'':'disabled')+'>'+(rewardedReady?'СМОТРЕТЬ ВИДЕО · +30 GC':'ВИДЕО ПОКА НЕДОСТУПНО')+'</button></article>';
 content.innerHTML='<div class="gw-store-account"><span class="gw-store-product-icon">'+(signed?'✓':'♙')+'</span><span class="gw-store-account-copy"><b>'+(signed?'Аккаунт подключён':'Нужен игровой аккаунт')+'</b><small>'+status+'</small></span>'+button+'</div>'+productCards+rewardCard+'<div class="gw-store-message" data-tone="">'+escapeStoreText(platformNote)+'</div><p class="gw-store-legal">Покупки работают только в сборке Яндекс Игр. В этой версии нет оплаты через сторонние сайты. Не закрывай игру во время подтверждения покупки.</p>';
}
function openStore(){renderStore();el('[data-store-modal]').hidden=false;}
function closeStore(){el('[data-store-modal]').hidden=true;}
function openStoreAccount(){closeStore();openAccount('store');}
function setStoreMessage(message,tone=''){const box=el('.gw-store-message');if(box){box.textContent=message;box.dataset.tone=tone;}}
async function watchRewardedCoins(button){
 const ads=window.GALRUSH_ADS;
 const grant=window.GALRUSH_EXTENSION_API?.grantCoins;
 if(typeof ads?.showRewardedAd!=='function'||typeof grant!=='function'){
  setStoreMessage('Показ видео или кошелёк GAL COINS сейчас недоступен.','error');return;
 }
 button.disabled=true;button.textContent='ЗАГРУЖАЕМ ВИДЕО…';
 let granted=false;
 try{
  const result=await ads.showRewardedAd({
   placement:'gal-rush-store-30-gc',
   rewardAmount:30,
   onReward(){granted=window.GALRUSH_EXTENSION_API?.grantCoins?.(30)===true;}
  });
  renderStore();
  if(result?.earned&&granted)setStoreMessage('+30 GAL COINS добавлены в кошелёк.','success');
  else if(result?.earned)setStoreMessage('Яндекс подтвердил просмотр, но кошелёк не принял награду. Повтори попытку позже.','error');
  else setStoreMessage('Награда не начислена: видео закрыто до подтверждения просмотра.','');
 }catch(error){renderStore();setStoreMessage('Не удалось запустить видео: '+String(error?.message||error),'error');}
}
async function purchaseStoreProduct(key,button){
 const api=window.GALRUSH_PURCHASES;
 if(!api?.isAuthenticated?.()&&!window.GALRUSH_SOCIAL?.getAuthState?.().user){openStoreAccount();return;}
 try{await api?.refresh?.()}catch{}
 if(!api?.purchase){setStoreMessage('Платёжный модуль недоступен. Перезагрузи игру и повтори попытку.','error');return;}
 button.disabled=true;button.textContent='ПОДТВЕРЖДАЕМ ПОКУПКУ…';
 try{
  const result=await api.purchase(key);
  renderStore();
  if(result?.ok){setStoreMessage(result.alreadyOwned?'Эта покупка уже активна на аккаунте.':'Покупка подтверждена сервером и привязана к аккаунту.','success');return;}
  const errors={
   'authentication-required':'Сессия аккаунта истекла. Войди снова.',
   'backend-unavailable':'Сервис сохранения покупок временно недоступен.',
   'purchase-verification-not-configured':'Серверная проверка покупок ещё не настроена.',
   'invalid_purchase_signature':'Не удалось проверить подпись покупки.',
   'purchase_token_already_used':'Этот платёж уже привязан к другому аккаунту.',
   'entitlement-not-confirmed':'Доступ не подтверждён сервером. Не повторяй оплату до проверки.',
   'product-not-configured':'Товар не найден в каталоге Яндекс Игр.',
   'payments-unavailable':'Платёжный сервис Яндекс Игр недоступен.'
  };
  setStoreMessage(errors[result?.reason]||'Покупка не завершена. Проверь статус товара и повтори попытку.','error');
 }catch(error){renderStore();setStoreMessage('Ошибка покупки: '+String(error?.message||error),'error');}
}



let accountMode='signin',accountPendingEmail='',accountAfterSuccess='',accountMessage='',accountTone='';
function authState(){try{return window.GALRUSH_SOCIAL?.getAuthState?.()||{status:'unavailable',user:null,error:'Сервис аккаунтов ещё не подключён.'}}catch{return{status:'error',user:null,error:'Не удалось проверить аккаунт.'}}}
function openAccount(afterSuccess=''){accountAfterSuccess=afterSuccess;accountMessage='';accountTone='';accountPendingEmail='';accountMode='signin';renderAccount();el('[data-account-modal]').hidden=false;}
function closeAccount(){el('[data-account-modal]').hidden=true;accountPendingEmail='';}
function renderAccount(){
 const content=el('[data-account-content]');if(!content)return;
 const state=authState(),user=state.user;
 if(user){
  content.innerHTML='<div class="gw-account-note">Аккаунт синхронизирован. Покупки и сетевые комнаты привязываются к этому профилю.</div><div class="gw-store-account"><span class="gw-store-product-icon">✓</span><span class="gw-store-account-copy"><b>'+escapeStoreText(state.username||user.email||'Игрок GAL RUSH')+'</b><small>'+escapeStoreText(user.email||'Аккаунт подключён')+'</small></span></div><div class="gw-account-message" data-tone="'+accountTone+'">'+escapeStoreText(accountMessage||'Профиль готов к игре.')+'</div><button class="gw-account-submit" type="button" data-account-signout>ВЫЙТИ ИЗ АККАУНТА</button>';
  return;
 }
 if(accountPendingEmail){
  content.innerHTML='<div class="gw-online-room-code"><small>ПОДТВЕРЖДЕНИЕ EMAIL</small><strong>✉</strong><p>Мы отправили письмо на '+escapeStoreText(accountPendingEmail)+'. Открой его и перейди по ссылке, затем вернись в игру и выполни вход.</p></div><div class="gw-account-message" data-tone="'+accountTone+'">'+escapeStoreText(accountMessage||'Проверь папку «Спам», если письма нет во входящих.')+'</div><button class="gw-account-submit" type="button" data-account-resend>ОТПРАВИТЬ ПИСЬМО ЕЩЁ РАЗ</button><button class="gw-account-secondary" type="button" data-account-back>НАЗАД К ВХОДУ</button>';
  return;
 }
 const ready=state.status==='ready';
 const signup=accountMode==='signup';
 const message=accountMessage||(state.status==='error'?state.error:state.status==='loading'?'Подключаем сервис аккаунтов…':'Для сохранения покупок и онлайн-игры нужен аккаунт.');
 content.innerHTML='<div class="gw-account-tabs"><button type="button" data-account-mode="signin" class="'+(!signup?'active':'')+'">Вход</button><button type="button" data-account-mode="signup" class="'+(signup?'active':'')+'">Регистрация</button></div>'+
 (signup?'<div class="gw-form-field"><label for="gwAccountUsername">ИГРОВОЙ НИК · USERNAME</label><input id="gwAccountUsername" autocomplete="username" maxlength="16" placeholder="Например, gal_player"></div>':'')+
 '<div class="gw-form-field"><label for="gwAccountEmail">EMAIL</label><input id="gwAccountEmail" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com"></div>'+
 '<div class="gw-form-field"><label for="gwAccountPassword">ПАРОЛЬ · НЕ МЕНЕЕ 8 СИМВОЛОВ</label><input id="gwAccountPassword" type="password" autocomplete="'+(signup?'new-password':'current-password')+'" minlength="8" placeholder="Введи пароль"></div>'+
 '<div class="gw-account-message" data-tone="'+(state.status==='error'?'error':accountTone)+'">'+escapeStoreText(message)+'</div>'+
 '<button class="gw-account-submit" type="button" data-account-submit '+(ready?'':'disabled')+'>'+(ready?(signup?'СОЗДАТЬ АККАУНТ':'ВОЙТИ В АККАУНТ'):(state.status==='error'?'СЕРВИС НЕДОСТУПЕН':'ПОДКЛЮЧЕНИЕ…'))+'</button>'+
 (!signup?'<button class="gw-account-secondary" type="button" data-account-forgot>ЗАБЫЛИ ПАРОЛЬ?</button>':'')+
 (state.status==='error'?'<button class="gw-account-secondary" type="button" data-account-retry>ПОВТОРИТЬ ПОДКЛЮЧЕНИЕ</button>':'')+
 '<p class="gw-account-note">Не используй пароль от Яндекс ID. Это отдельный игровой аккаунт GAL RUSH. Подтверждение email может потребоваться для регистрации.</p>';
}
async function submitAccount(){
 const social=window.GALRUSH_SOCIAL;
 if(!social?.authenticate){accountMessage='Сервис регистрации ещё не подключился. Проверь интернет и повтори попытку.';accountTone='error';renderAccount();return;}
 const email=el('#gwAccountEmail')?.value.trim()||'',password=el('#gwAccountPassword')?.value||'',username=el('#gwAccountUsername')?.value.trim()||'';
 const signup=accountMode==='signup';
 if(!email||!password){accountMessage='Заполни email и пароль.';accountTone='error';renderAccount();return;}
 if(signup&&!/^[a-zA-Z0-9_]{3,16}$/.test(username)){accountMessage='Username должен быть длиной 3–16 символов: латинские буквы, цифры и _.';accountTone='error';renderAccount();return;}
 const button=el('[data-account-submit]');if(button){button.disabled=true;button.textContent=signup?'СОЗДАЁМ АККАУНТ…':'ВХОДИМ…';}
 const result=await social.authenticate({mode:signup?'signup':'signin',email,password,username});
 if(!result?.ok){
  accountMessage=result?.message||'Не удалось выполнить запрос. Повтори попытку.';accountTone='error';renderAccount();return;
 }
 if(result.requiresEmailConfirmation){
  accountPendingEmail=email;accountMessage='Аккаунт создан. Для завершения регистрации подтверди адрес по ссылке из письма.';accountTone='success';renderAccount();return;
 }
 accountMessage='Аккаунт подключён.';accountTone='success';
 try{await window.GALRUSH_PURCHASES?.refresh?.()}catch{}
 closeAccount();
 if(accountAfterSuccess==='store'){openStore();setStoreMessage('Аккаунт подключён. Каталог покупок обновлён.','success');}
 if(accountAfterSuccess==='online')openOnlineLobby();
 if(accountAfterSuccess==='season')window.GALRUSH_SEASON_PASS_UI?.open?.();
 accountAfterSuccess='';
}
async function requestAccountPasswordReset(){
 const email=el('#gwAccountEmail')?.value.trim()||'';
 const result=await window.GALRUSH_SOCIAL?.requestPasswordReset?.(email);
 accountMessage=result?.ok?'Письмо для сброса пароля отправлено. Проверь почту и папку «Спам».':(result?.message||'Не удалось отправить письмо для сброса пароля.');
 accountTone=result?.ok?'success':'error';renderAccount();
}
async function resendAccountConfirmation(){
 const result=await window.GALRUSH_SOCIAL?.resendSignupConfirmation?.(accountPendingEmail);
 accountMessage=result?.ok?'Письмо отправлено повторно. Проверь входящие и папку «Спам».':(result?.message||'Не удалось отправить письмо.');
 accountTone=result?.ok?'success':'error';renderAccount();
}
async function signOutAccount(){
 const result=await window.GALRUSH_SOCIAL?.signOut?.();
 if(!result?.ok){accountMessage=result?.message||'Не удалось выйти из аккаунта.';accountTone='error';renderAccount();return;}
 accountMessage='Ты вышел из аккаунта.';accountTone='success';renderAccount();
 try{await window.GALRUSH_PURCHASES?.refresh?.()}catch{}
}
let onlineMessage='',onlineTone='';
function openOnlineLobby(){
 const state=authState();
 if(!state.user){openAccount('online');return;}
 onlineMessage='';onlineTone='';renderOnlineLobby();el('[data-online-modal]').hidden=false;
}
function closeOnlineLobby(){el('[data-online-modal]').hidden=true;}
function renderOnlineLobby(){
 const content=el('[data-online-content]');if(!content)return;
 const social=window.GALRUSH_SOCIAL,state=authState(),room=social?.getOnlineRoom?.();
 if(!state.user){
  content.innerHTML='<div class="gw-online-status">Чтобы играть с другом по сети, войди в аккаунт GAL RUSH.</div><button class="gw-account-submit" type="button" data-online-login>ВОЙТИ ИЛИ ЗАРЕГИСТРИРОВАТЬСЯ</button>';return;
 }
 if(room?.status==='waiting'){
  content.innerHTML='<div class="gw-online-room-code"><small>КОД ПРИГЛАШЕНИЯ · ОТПРАВЬ ДРУГУ</small><strong>'+escapeStoreText(room.invite_code||'------')+'</strong><p>Комната активна 2 часа. Друг должен войти в GAL RUSH и ввести этот код.</p></div><div class="gw-online-actions"><button type="button" data-online-copy>СКОПИРОВАТЬ КОД</button><button type="button" class="secondary" data-online-leave>ОТМЕНИТЬ КОМНАТУ</button></div><div class="gw-online-status">Ожидаем подключения второго игрока… Окно можно закрыть — приглашение останется активным.</div>';
  return;
 }
 if(room?.status==='playing'){
  content.innerHTML='<div class="gw-online-status">Соперник подключён. Онлайн-партия уже запускается.</div>';
  return;
 }
 content.innerHTML='<div class="gw-online-status">Создай приватную комнату, пригласи друга по игровому имени или отправь ему код. Также можно подключиться по коду соперника.</div>'+(onlineMessage?'<div class="gw-account-message" data-tone="'+onlineTone+'">'+escapeStoreText(onlineMessage)+'</div>':'')+'<button class="gw-account-submit" type="button" data-online-create>СОЗДАТЬ КОМНАТУ ПО КОДУ</button><div class="gw-form-field"><label for="gwFriendUsername">USERNAME ДРУГА · НЕОБЯЗАТЕЛЬНО</label><input id="gwFriendUsername" maxlength="16" autocomplete="off" placeholder="Игровое имя друга"></div><button class="gw-account-secondary" type="button" data-online-invite>СОЗДАТЬ ПРИГЛАШЕНИЕ ДРУГУ</button><div class="gw-form-field"><label for="gwOnlineCode">КОД КОМНАТЫ</label><input id="gwOnlineCode" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="Например, A1B2C3"></div><button class="gw-account-secondary" type="button" data-online-join>ПОДКЛЮЧИТЬСЯ ПО КОДУ</button>';
}
async function createOnlineRoom(invitedUsername=null){
 const button=el(invitedUsername?'[data-online-invite]':'[data-online-create]');if(button){button.disabled=true;button.textContent=invitedUsername?'ОТПРАВЛЯЕМ ПРИГЛАШЕНИЕ…':'СОЗДАЁМ КОМНАТУ…'}
 const result=await window.GALRUSH_SOCIAL?.createOnlineRoom?.(invitedUsername);
 onlineMessage=result?.message||(result?.ok?(invitedUsername?'Приглашение создано. Отправь другу код комнаты.':'Комната создана. Отправь код другу.'):'Не удалось создать комнату.');
 onlineTone=result?.ok?'success':'error';renderOnlineLobby();
}
async function joinOnlineRoom(){
 const code=el('#gwOnlineCode')?.value.trim().toUpperCase()||'';
 if(!code){onlineMessage='Введи код комнаты.';onlineTone='error';renderOnlineLobby();return;}
 const button=el('[data-online-join]');if(button){button.disabled=true;button.textContent='ПОДКЛЮЧАЕМСЯ…'}
 const result=await window.GALRUSH_SOCIAL?.joinOnlineRoom?.(code);
 onlineMessage=result?.message||'';onlineTone=result?.ok?'success':'error';renderOnlineLobby();
}
async function leaveOnlineRoom(){
 await window.GALRUSH_SOCIAL?.leaveOnlineRoom?.();
 if(game?.mode==='online')exitMatch(false);
 renderOnlineLobby();
}
async function copyOnlineCode(){
 const code=window.GALRUSH_SOCIAL?.getOnlineRoom?.()?.invite_code||'';
 try{await navigator.clipboard.writeText(code);onlineMessage='Код скопирован. Отправь его другу.';onlineTone='success';}
 catch{onlineMessage='Выдели и скопируй код вручную: '+code;onlineTone='';}
 renderOnlineLobby();
}

function canLocalAct(){if(!game||game.status!=='playing')return false;if(game.mode==='local')return true;if(game.mode==='online')return game.turn===game.online.localIndex;return game.turn===0}
function sound(kind){if(!settings.sound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audio||=new Audio();if(audio.state==='suspended')audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=kind==='wall'?220:kind==='win'?660:420;gain.gain.setValueAtTime(.0001,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.08,audio.currentTime+.015);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.16);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.17)}catch{}}
function setStatus(message){el('[data-game-status]').textContent=message}
function animateMove(index,from,to){if(!settings.animations){game.animation=null;return}game.animation={index,from,to,start:performance.now(),duration:240}}
function goalReached(p,index){if(game.mode==='center')return p.x===4&&p.y===4;if(game.mode==='race')return p.y===0;return index===0?p.y===0:p.y===8}
function blocked(a,b,walls){const dx=b.x-a.x,dy=b.y-a.y;for(const w of walls){if(dy&&w.o==='h'&&w.y===Math.min(a.y,b.y)&&(w.x===a.x||w.x+1===a.x))return true;if(dx&&w.o==='v'&&w.x===Math.min(a.x,b.x)&&(w.y===a.y||w.y+1===a.y))return true}return false}
function distance(start,index,walls){const target=game.mode==='center'?{x:4,y:4}:null,goal=game.mode==='race'?0:(index===0?0:8),queue=[{x:start.x,y:start.y,d:0}],seen=new Set([start.x+','+start.y]);for(let i=0;i<queue.length;i++){const p=queue[i];if(target?p.x===target.x&&p.y===target.y:p.y===goal)return p.d;for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const n={x:p.x+dx,y:p.y+dy};if(n.x<0||n.y<0||n.x>8||n.y>8||blocked(p,n,walls))continue;const k=n.x+','+n.y;if(seen.has(k))continue;seen.add(k);queue.push({x:n.x,y:n.y,d:p.d+1})}}return Infinity}
function validMoves(index,players=game.players,walls=game.walls){const me=players[index],other=players[1-index],out=[];for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const n={x:me.x+dx,y:me.y+dy};if(n.x<0||n.y<0||n.x>8||n.y>8||blocked(me,n,walls))continue;if(n.x!==other.x||n.y!==other.y){out.push(n);continue}const jump={x:other.x+dx,y:other.y+dy};if(jump.x>=0&&jump.y>=0&&jump.x<=8&&jump.y<=8&&!blocked(other,jump,walls)){out.push(jump);continue}const sides=dx===0?[[1,0],[-1,0]]:[[0,1],[0,-1]];for(const [sx,sy] of sides){const d={x:other.x+sx,y:other.y+sy};if(d.x>=0&&d.y>=0&&d.x<=8&&d.y<=8&&!blocked(other,d,walls))out.push(d)}}return out.filter((p,i,a)=>a.findIndex(v=>v.x===p.x&&v.y===p.y)===i)}
function overlaps(w,walls){return walls.some(old=>{if(old.x===w.x&&old.y===w.y)return true;if(old.o===w.o&&old.o==='h'&&old.y===w.y&&Math.abs(old.x-w.x)<=1)return true;if(old.o===w.o&&old.o==='v'&&old.x===w.x&&Math.abs(old.y-w.y)<=1)return true;return false})}
function validWall(w){if(w.x<0||w.y<0||w.x>7||w.y>7||overlaps(w,game.walls))return false;const candidate=game.walls.concat([w]);return Number.isFinite(distance(game.players[0],0,candidate))&&Number.isFinite(distance(game.players[1],1,candidate))}
function pathToGoal(start,index,walls){
 const target=game.mode==='center'?{x:4,y:4}:null,goal=game.mode==='race'?0:(index===0?0:8);
 const queue=[{x:start.x,y:start.y}],seen=new Set([start.x+','+start.y]),parent=new Map();
 for(let i=0;i<queue.length;i++){
  const p=queue[i],key=p.x+','+p.y;
  if(target?p.x===target.x&&p.y===target.y:p.y===goal){
   const path=[p];let cursor=key;
   while(parent.has(cursor)){const prev=parent.get(cursor);path.push(prev);cursor=prev.x+','+prev.y}
   return path.reverse();
  }
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
   const n={x:p.x+dx,y:p.y+dy},k=n.x+','+n.y;
   if(n.x<0||n.y<0||n.x>8||n.y>8||seen.has(k)||blocked(p,n,walls))continue;
   seen.add(k);parent.set(k,p);queue.push(n);
  }
 }
 return [];
}
function wallOptions(index){
 const out=[],rivalIndex=1-index,path=pathToGoal(game.players[rivalIndex],rivalIndex,game.walls),candidates=new Map();
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];
  if(a.x===b.x){
   const y=Math.min(a.y,b.y);
   for(const x of [a.x-1,a.x])if(x>=0&&x<=7&&y>=0&&y<=7){const w={x,y,o:'h'};candidates.set(x+','+y+',h',w)}
  }else{
   const x=Math.min(a.x,b.x);
   for(const y of [a.y-1,a.y])if(x>=0&&x<=7&&y>=0&&y<=7){const w={x,y,o:'v'};candidates.set(x+','+y+',v',w)}
  }
 }
 for(const wall of candidates.values()){
  if(overlaps(wall,game.walls))continue;
  const next=game.walls.concat([wall]),own=distance(game.players[index],index,next),rival=distance(game.players[rivalIndex],rivalIndex,next);
  if(!Number.isFinite(own)||!Number.isFinite(rival))continue;
  out.push({wall,own,rival,score:rival-own});
 }
 return out.sort((a,b)=>b.score-a.score);
}
function updateHud(){const pd=distance(game.players[0],0,game.walls),bd=distance(game.players[1],1,game.walls);el('[data-player-distance]').textContent='До цели: '+(Number.isFinite(pd)?pd:'—');el('[data-bot-distance]').textContent='До цели: '+(Number.isFinite(bd)?bd:'—');el('[data-player-walls]').textContent=game.infinite?'∞':game.players[0].walls;el('[data-bot-walls]').textContent=game.infinite?'∞':game.players[1].walls;const local=game.mode==='local',online=game.mode==='online',seat=online?game.online.localIndex:0;const p0=el('[data-player-card="0"] b'),p1=el('[data-player-card="1"] b');if(local){p0.textContent='ИГРОК 1';p1.textContent='ИГРОК 2'}else if(online){p0.textContent=seat===0?'ТЫ':'СОПЕРНИК';p1.textContent=seat===1?'ТЫ':'СОПЕРНИК'}else{p0.textContent='ТЫ';p1.textContent='БОТ'}el('[data-turn-label]').textContent=local?'ХОД ИГРОКА '+(game.turn+1):online?(game.turn===seat?'ТВОЙ ХОД':'ХОД СОПЕРНИКА'):(game.turn===0?'ТВОЙ ХОД':'ХОД БОТА');app.querySelectorAll('[data-player-card]').forEach(c=>c.classList.toggle('active',Number(c.dataset.playerCard)===game.turn));el('[data-match-mode]').textContent=MODES[game.mode]?.title||'Онлайн-дуэль'}
function beginGame(){const info=MODES[selection.mode]||MODES.race;game={mode:selection.mode,difficulty:selection.difficulty,infinite:selection.obstacles==='infinite',players:[{...info.player,walls:10,moves:0},{...info.bot,walls:10,moves:0}],walls:[],turn:0,action:'move',orientation:'h',status:'playing'};paused=false;el('[data-settings-modal]').hidden=true;el('[data-pause-modal]').hidden=true;el('[data-result-modal]').hidden=true;showScreen('match');setStatus(info.goal+' Нажми на соседнюю клетку.');updateHud();requestAnimationFrame(()=>{resizeBoard();if(!metrics?.board)setTimeout(resizeBoard,60)});sound('move')}
function placeWall(index,x,y,o){const actor=game.players[index],wall={x,y,o};if(!game.infinite&&actor.walls<=0){setStatus('Препятствия закончились. Продолжай ходами.');return false}if(!validWall(wall)){setStatus('Сюда нельзя поставить препятствие: оно перекрывает путь или пересекается с другим.');return false}game.walls.push(wall);if(!game.infinite)actor.walls--;return true}
function showGameResult(index){clearTimeout(botTimer);const local=game.mode==='local',online=game.mode==='online',won=online?index===game.online.localIndex:index===0;const title=el('#gwResultTitle');title.textContent=local?'ПОБЕДА ИГРОКА '+(index+1):won?'ПОБЕДА!':online?'ПОБЕДА СОПЕРНИКА':'БОТ ПОБЕДИЛ';el('[data-result-copy]').textContent=local?'Игрок '+(index+1)+' первым достиг цели. Передай устройство сопернику для следующей партии.':online?(won?'Ты первым достиг цели. Онлайн-партия завершена.':'Соперник первым достиг цели. Онлайн-партия завершена.'):(index===0?'Ты первым достиг цели. Партия сыграна.':'Бот добрался до цели раньше. Попробуй другую тактику.');el('[data-result-modal]').hidden=false;sound(won?'win':'wall')}
function finishIfWon(index){if(!goalReached(game.players[index],index))return false;game.status='finished';showGameResult(index);if(game.mode==='online'&&index===game.online.localIndex)window.GALRUSH_SOCIAL?.finishMatch?.('you');return true}
async function playerMove(x,y){if(!game||game.status!=='playing'||!canLocalAct())return;const local=game.mode==='local'||game.mode==='online',index=local?game.turn:0;const moves=validMoves(index);if(!moves.some(p=>p.x===x&&p.y===y)){setStatus('Выбери одну из подсвеченных соседних клеток.');return}const from={x:game.players[index].x,y:game.players[index].y};game.players[index].x=x;game.players[index].y=y;game.players[index].moves++;animateMove(index,from,{x,y});sound('move');if(game.mode==='online'){const sent=await window.GALRUSH_SOCIAL?.onLocalAction?.({type:'move',owner:'you',to:{x,y}});if(!sent?.ok){setStatus(sent?.message||'Ход не отправлен. Подожди обновления комнаты.');return}}if(finishIfWon(index)){updateHud();drawBoard();return}game.action='move';if(local){game.turn=1-index;updateHud();drawBoard();setStatus(game.mode==='online'?(game.turn===game.online.localIndex?'Твой ход.':'Ожидаем ход соперника…'):'Ход игрока '+(game.turn+1)+'. Передай устройство.');return}game.turn=1;updateHud();drawBoard();setStatus('Бот рассчитывает следующий ход…');botTimer=setTimeout(botTurn,settings.animations?430:100)}
async function playerWall(x,y){if(!game||game.status!=='playing'||!canLocalAct())return;const local=game.mode==='local'||game.mode==='online',index=local?game.turn:0;if(placeWall(index,x,y,game.orientation)){sound('wall');if(game.mode==='online'){const wall=game.walls[game.walls.length-1];const sent=await window.GALRUSH_SOCIAL?.onLocalAction?.({type:'wall',owner:'you',center:{x:wall.x,y:wall.y},orientation:wall.o});if(!sent?.ok){setStatus(sent?.message||'Препятствие не отправлено. Подожди обновления комнаты.');return}}game.action='move';if(local){game.turn=1-index;updateHud();drawBoard();setStatus(game.mode==='online'?(game.turn===game.online.localIndex?'Твой ход.':'Ожидаем ход соперника…'):'Ход игрока '+(game.turn+1)+'. Передай устройство.');return}game.turn=1;updateHud();drawBoard();setStatus('Препятствие установлено. Бот отвечает…');botTimer=setTimeout(botTurn,settings.animations?430:100)}}
function botTurn(){if(!game||game.status!=='playing'||game.turn!==1)return;const options=[],cb=distance(game.players[1],1,game.walls),ch=distance(game.players[0],0,game.walls);for(const move of validMoves(1)){const ps=game.players.map((p,i)=>i===1?{...p,x:move.x,y:move.y}:p),own=distance(ps[1],1,game.walls),rival=distance(ps[0],0,game.walls);options.push({type:'move',move,score:(cb-own)*2.1+(ch-rival)*.25+Math.random()*.05})}if(game.infinite||game.players[1].walls>0){for(const item of wallOptions(1))options.push({type:'wall',wall:item.wall,score:(item.rival-ch)*1.5-(item.own-cb)*1.2+Math.random()*.05})}options.sort((a,b)=>b.score-a.score);const pool=options.slice(0,Math.min(LEVELS.find(v=>v.id===game.difficulty)?.pool||3,options.length));const choice=pool[Math.floor(Math.random()*pool.length)]||{type:'move',move:validMoves(1)[0]};if(choice.type==='wall'&&choice.wall){game.walls.push(choice.wall);if(!game.infinite)game.players[1].walls--;setStatus('Бот установил препятствие.');sound('wall')}else if(choice.move){const from={x:game.players[1].x,y:game.players[1].y};game.players[1].x=choice.move.x;game.players[1].y=choice.move.y;game.players[1].moves++;animateMove(1,from,choice.move);setStatus('Твой ход. Выбери действие.');sound('move')}if(finishIfWon(1)){updateHud();drawBoard();return}game.turn=0;updateHud();drawBoard()}
function resizeBoard(){if(!canvas||el('[data-screen="match"]').hidden)return;const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.floor(r.width*dpr)),h=Math.max(1,Math.floor(r.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.setTransform(dpr,0,0,dpr,0,0);metrics={width:r.width,height:r.height};drawBoard()}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function drawSphere(x,y,r,colors){const sh=ctx.createRadialGradient(x+r*.1,y+r*.65,1,x+r*.1,y+r*.65,r*1.35);sh.addColorStop(0,'#071a302d');sh.addColorStop(1,'#071a3000');ctx.fillStyle=sh;ctx.beginPath();ctx.ellipse(x+r*.1,y+r*.85,r*1.05,r*.42,0,0,Math.PI*2);ctx.fill();const g=ctx.createRadialGradient(x-r*.36,y-r*.44,r*.04,x,y,r*1.12);g.addColorStop(0,colors[0]);g.addColorStop(.24,colors[1]);g.addColorStop(.72,colors[2]);g.addColorStop(1,colors[3]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffffff55';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.ellipse(x-r*.28,y-r*.38,r*.2,r*.1,-.5,0,Math.PI*2);ctx.fill()}
function drawWall(w,theme,ox,oy,cell){
  const depth=cell*.13,thick=cell*.17;
  let x,y,width,height;
  if(w.o==='h'){x=ox+w.x*cell+cell*.05;y=oy+(w.y+1)*cell-thick/2;width=cell*1.9;height=thick}
  else{x=ox+(w.x+1)*cell-thick/2;y=oy+w.y*cell+cell*.05;width=thick;height=cell*1.9}
  const dx=depth*.72,dy=-depth;
  ctx.fillStyle='#102b4938';ctx.beginPath();ctx.ellipse(x+width/2,y+height/2+depth,width*.58,height*.82,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.lineTo(x+width+dx,y+dy);ctx.lineTo(x+width,y);ctx.closePath();ctx.fillStyle=theme.wallLight;ctx.fill();
  ctx.beginPath();ctx.moveTo(x+width,y);ctx.lineTo(x+width+dx,y+dy);ctx.lineTo(x+width+dx,y+height+dy);ctx.lineTo(x+width,y+height);ctx.closePath();ctx.fillStyle='#263f5c';ctx.fill();
  const g=ctx.createLinearGradient(x,y,x+width,y+height);g.addColorStop(0,theme.wallLight);g.addColorStop(.48,theme.wall);g.addColorStop(1,'#233c59');
  ctx.fillStyle=g;ctx.strokeStyle='#ffffff80';ctx.lineWidth=1;roundRect(x,y,width,height,Math.max(3,thick*.3));ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffffff66';roundRect(x+2,y+1,width-4,Math.max(2,depth*.35),2);ctx.fill();
  ctx.fillStyle='#17345055';roundRect(x+2,y+height-depth*.22,width-4,Math.max(2,depth*.28),2);ctx.fill();
}
function drawBoard(){if(!ctx||!metrics||!game)return;const theme=THEMES[settings.theme],w=metrics.width,h=metrics.height,size=Math.min(w,h)-16,cell=size/9,ox=(w-size)/2,oy=(h-size)/2;metrics.board={x:ox,y:oy,cell};ctx.clearRect(0,0,w,h);ctx.save();ctx.shadowColor='#173a5d22';ctx.shadowBlur=15;ctx.shadowOffsetY=6;const outer=ctx.createLinearGradient(ox,oy,ox+size,oy+size);outer.addColorStop(0,theme.wallLight);outer.addColorStop(1,theme.board);ctx.fillStyle=outer;roundRect(ox-5,oy-5,size+10,size+10,15);ctx.fill();ctx.restore();for(let y=0;y<9;y++)for(let x=0;x<9;x++){const px=ox+x*cell+1,py=oy+y*cell+1,target=game.mode==='center'?x===4&&y===4:(game.mode==='race'?y===0:(y===0||y===8)),grad=ctx.createLinearGradient(px,py,px+cell,py+cell);grad.addColorStop(0,(x+y)%2===0?theme.cellA:theme.cellB);grad.addColorStop(1,(x+y)%2===0?theme.cellB:theme.cellA);ctx.fillStyle=grad;roundRect(px,py,cell-2,cell-2,Math.max(3,cell*.08));ctx.fill();if(target){ctx.strokeStyle=theme.accent+'88';ctx.lineWidth=2;roundRect(px+3,py+3,cell-8,cell-8,Math.max(2,cell*.07));ctx.stroke()}}ctx.strokeStyle=theme.wall+'66';ctx.lineWidth=1;for(let i=1;i<9;i++){ctx.beginPath();ctx.moveTo(ox+i*cell,oy+2);ctx.lineTo(ox+i*cell,oy+size-2);ctx.stroke();ctx.beginPath();ctx.moveTo(ox+2,oy+i*cell);ctx.lineTo(ox+size-2,oy+i*cell);ctx.stroke()}game.walls.forEach(w=>drawWall(w,theme,ox,oy,cell));if(canLocalAct()&&game.action==='move'&&game.status==='playing'){validMoves(game.mode==='local'||game.mode==='online'?game.turn:0).forEach(p=>{ctx.fillStyle=theme.accent+'66';ctx.beginPath();ctx.arc(ox+(p.x+.5)*cell,oy+(p.y+.5)*cell,cell*.11,0,Math.PI*2);ctx.fill()})}game.players.forEach((p,i)=>{let px=p.x,py=p.y;const a=game.animation;if(a&&a.index===i){const t=Math.min(1,(performance.now()-a.start)/a.duration),ease=1-Math.pow(1-t,3);px=a.from.x+(a.to.x-a.from.x)*ease;py=a.from.y+(a.to.y-a.from.y)*ease;if(t<1)requestAnimationFrame(drawBoard);else game.animation=null}drawSphere(ox+(px+.5)*cell,oy+(py+.5)*cell,cell*.31,i===0?['#fff','#a8d7ff',theme.player,'#123f80']:['#fff','#ffc4bc',theme.bot,'#822d37'])})}
function boardClick(e){if(!game||game.status!=='playing'||!canLocalAct()||paused)return;const r=canvas.getBoundingClientRect(),p={x:e.clientX-r.left,y:e.clientY-r.top},m=metrics?.board;if(!m)return;const col=Math.floor((p.x-m.x)/m.cell),row=Math.floor((p.y-m.y)/m.cell);if(col<0||row<0||col>8||row>8)return;if(game.action==='wall')playerWall(Math.min(7,col),Math.min(7,row));else playerMove(col,row)}
function startWizard(){step=1;renderWizard();showScreen('wizard')}
function renderWizard(){el('#gwWizardContent').innerHTML=wizardMarkup()}
let settingsWasPaused=false,resumeAfterSettings=false;
function openSettings(){settingsWasPaused=!el('[data-pause-modal]').hidden;resumeAfterSettings=!!game&&app.dataset.screen==='match'&&!settingsWasPaused;if(settingsWasPaused)el('[data-pause-modal]').hidden=true;if(resumeAfterSettings){paused=true;clearTimeout(botTimer)}el('[data-settings-modal]').hidden=false;setTheme()}
function closeSettings(){el('[data-settings-modal]').hidden=true;if(settingsWasPaused)el('[data-pause-modal]').hidden=false;else if(resumeAfterSettings){paused=false;if(game&&game.turn===1)botTimer=setTimeout(botTurn,settings.animations?220:70)}settingsWasPaused=false;resumeAfterSettings=false}
function exitMatch(closeRoom=true){if(game?.mode==='online'&&closeRoom)window.GALRUSH_SOCIAL?.leaveOnlineRoom?.();clearTimeout(botTimer);game=null;paused=false;el('[data-pause-modal]').hidden=true;el('[data-result-modal]').hidden=true;showScreen('home')}
function toggleAction(action){if(!game||!canLocalAct()||game.status!=='playing')return;game.action=action;el('[data-action-mode="move"]').classList.toggle('active',action==='move');el('[data-action-mode="wall"]').classList.toggle('active',action==='wall');el('.gw-wall-tools').hidden=action!=='wall';setStatus(action==='move'?'Выбери подсвеченную клетку для хода.':'Выбери место на поле для препятствия.');drawBoard()}
app.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
if(b.hasAttribute('data-open-wizard')){startWizard();sound('move')}
if(b.hasAttribute('data-start-local')){selection.mode='local';selection.obstacles='limited';selection.difficulty='normal';beginGame();sound('move')}
if(b.hasAttribute('data-open-online'))openOnlineLobby();
if(b.hasAttribute('data-open-settings')||b.hasAttribute('data-match-settings'))openSettings();
if(b.hasAttribute('data-open-store'))openStore();
if(b.hasAttribute('data-close-store'))closeStore();
if(b.hasAttribute('data-open-account'))openAccount();
if(b.hasAttribute('data-open-account-store'))openAccount('store');
if(b.hasAttribute('data-close-account'))closeAccount();
if(b.hasAttribute('data-account-mode')){accountMode=b.dataset.accountMode;accountMessage='';accountTone='';renderAccount()}
if(b.hasAttribute('data-account-submit'))await submitAccount();
if(b.hasAttribute('data-account-forgot'))await requestAccountPasswordReset();
if(b.hasAttribute('data-account-retry')){await window.GALRUSH_SOCIAL?.retryBackend?.();renderAccount()}
if(b.hasAttribute('data-account-resend'))await resendAccountConfirmation();
if(b.hasAttribute('data-account-back')){accountPendingEmail='';accountMode='signin';accountMessage='';accountTone='';renderAccount()}
if(b.hasAttribute('data-account-signout'))await signOutAccount();
if(b.hasAttribute('data-online-login')){closeOnlineLobby();openAccount('online')}
if(b.hasAttribute('data-close-online'))closeOnlineLobby();
if(b.hasAttribute('data-online-create'))await createOnlineRoom();
if(b.hasAttribute('data-online-invite')){const username=el('#gwFriendUsername')?.value.trim().toLowerCase()||'';if(!/^[a-z0-9_]{3,16}$/.test(username)){onlineMessage='Введи корректный username: 3–16 символов, латиница, цифры и _.';onlineTone='error';renderOnlineLobby()}else await createOnlineRoom(username)}
if(b.hasAttribute('data-online-join'))await joinOnlineRoom();
if(b.hasAttribute('data-online-copy'))await copyOnlineCode();
if(b.hasAttribute('data-online-leave'))await leaveOnlineRoom();
if(b.hasAttribute('data-store-buy'))await purchaseStoreProduct(b.dataset.storeBuy,b);
if(b.hasAttribute('data-store-rewarded'))await watchRewardedCoins(b);
if(b.hasAttribute('data-close-settings'))closeSettings();
if(b.hasAttribute('data-next')){if(step<3){step++;renderWizard()}}
if(b.hasAttribute('data-back')){if(step>1){step--;renderWizard()}else showScreen('home')}
if(b.hasAttribute('data-cancel'))showScreen('home');
if(b.hasAttribute('data-mode-choice')){selection.mode=b.dataset.modeChoice;renderWizard()}
if(b.hasAttribute('data-difficulty-choice')){selection.difficulty=b.dataset.difficultyChoice;renderWizard()}
if(b.hasAttribute('data-obstacle-choice')){selection.obstacles=b.dataset.obstacleChoice;renderWizard()}
if(b.hasAttribute('data-start-game'))beginGame();
if(b.hasAttribute('data-pref')){settings[b.dataset.pref]=!settings[b.dataset.pref];saveSettings();setTheme()}
if(b.hasAttribute('data-theme-choice')){settings.theme=b.dataset.themeChoice;saveSettings();setTheme();if(game)drawBoard()}
if(b.hasAttribute('data-pause')){paused=true;clearTimeout(botTimer);el('[data-pause-modal]').hidden=false}
if(b.hasAttribute('data-resume')){paused=false;el('[data-pause-modal]').hidden=true;if(game&&game.mode!=='local'&&game.mode!=='online'&&game.turn===1)botTimer=setTimeout(botTurn,settings.animations?220:70)}
if(b.hasAttribute('data-exit-match'))exitMatch();
if(b.hasAttribute('data-restart')){
  if(game?.mode==='online'){exitMatch();openOnlineLobby();return;}
  const ads=window.GALRUSH_ADS;
  if(window.GALRUSH_PLATFORM?.isYandexGames&&ads?.enabled&&typeof ads.showAdBreak==='function'){
    try{await ads.showAdBreak()}catch(error){console.warn('GAL RUSH could not show the between-match ad:',error)}
  }
  beginGame();
}
if(b.hasAttribute('data-action-mode'))toggleAction(b.dataset.actionMode);
if(b.hasAttribute('data-orientation')){game.orientation=b.dataset.orientation;app.querySelectorAll('[data-orientation]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.orientation===game.orientation)));setStatus(game.orientation==='h'?'Горизонтальное препятствие':'Вертикальное препятствие')}
});
canvas.addEventListener('pointerup',boardClick);
if(!('PointerEvent' in window))canvas.addEventListener('click',boardClick);
canvas.addEventListener('pointermove',()=>{canvas.style.cursor=game?.action==='wall'&&canLocalAct()?'crosshair':'default'});
window.addEventListener('resize',resizeBoard);
['galrush:platform-ready','galrush:entitlements-updated','galrush:session-updated'].forEach(name=>document.addEventListener(name,()=>{if(!el('[data-store-modal]').hidden)renderStore();if(!el('[data-account-modal]').hidden)renderAccount()}));
document.addEventListener('galrush:online-room-updated',()=>{if(!el('[data-online-modal]').hidden)renderOnlineLobby()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!el('[data-settings-modal]').hidden)closeSettings();else if(!el('[data-pause-modal]').hidden){paused=false;el('[data-pause-modal]').hidden=true}else if(app.dataset.screen==='match'&&game){paused=true;el('[data-pause-modal]').hidden=false}}});
window.GALRUSH_WEB_EXPERIENCE=Object.freeze({version:'4.0.0',getSettings:()=>({...settings}),getState:()=>game?{mode:game.mode,difficulty:game.difficulty,infinite:game.infinite,turn:game.turn,status:game.status,animating:!!game.animation,players:game.players.map(p=>({...p})),walls:game.walls.length,online:game.online?{...game.online}:null,board:metrics?.board?{...metrics.board}:null}:null,start:beginGame,openSettings,openAccount,openStore,openOnlineLobby,applyOnlineRoom,backToMenu:exitMatch});
showScreen('home');
})();
