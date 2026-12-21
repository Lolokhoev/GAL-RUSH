(() => {
'use strict';
const $=id=>document.getElementById(id);
const api=()=>window.GALRUSH_EXTENSION_API||{};
const style=document.createElement('style');
style.id='gr-next-stage-style';
style.textContent=`
body.gr-match-active .top{display:flex!important;justify-content:flex-end!important;min-height:44px!important;padding:4px 8px!important;background:transparent!important;box-shadow:none!important;border:0!important}
body.gr-match-active .top .brand{display:none!important}
body.gr-match-active .top-right{display:flex!important;justify-content:flex-end!important;width:100%!important;margin:0!important}
body.gr-match-active .top-right>*:not(#grMenuButton){display:none!important}
body.gr-match-active #grMenuButton{display:grid!important;width:42px!important;height:42px!important;border-radius:14px!important;background:var(--gm-accent,#18a99c)!important;color:#fff!important;border:0!important;font-size:0!important;box-shadow:0 6px 18px #173a3b24!important}
body.gr-match-active #grMenuButton span{font-size:21px;line-height:1}
body.gr-match-active .footer{display:none!important}
body.gr-match-active .player-head span:last-child,body.gr-match-active .distance{display:none!important}
body.gr-match-active .turn-meta,body.gr-match-active #turnHint,body.gr-match-active .board-badge,body.gr-match-active .action-foot{display:none!important}
body.gr-match-active .score{gap:7px!important;margin-top:3px!important}
body.gr-match-active .player-card{padding:10px 11px!important;min-height:55px!important}
body.gr-match-active .turn-line{padding:9px 12px!important;min-height:42px!important;margin:8px 0!important}
body.gr-match-active .board-wrap{margin:8px 0!important}
body.gr-match-active .action-card{padding:8px!important;margin-top:8px!important}
body.gr-match-active .controls .action{min-height:48px!important}
body.gr-match-active #wallTools:not([hidden]){display:grid!important}
body.gr-match-active #grxHub{display:none!important}
#grMatchSettings,#grVictory{position:fixed;inset:0;z-index:10100;display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:rgba(7,14,24,.56);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
#grMatchSettings.open,#grVictory.open{display:flex}
#grMatchSettings .panel,#grVictory .panel{width:min(420px,100%);border-radius:24px;padding:20px;background:#fff;color:#18323c;border:1px solid #dce8e7;box-shadow:0 24px 80px #06121f55;animation:grPanelIn .28s cubic-bezier(.2,.8,.2,1) both}
#grMatchSettings .head{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
#grMatchSettings .head b{display:block;font-size:17px;letter-spacing:.5px}
#grMatchSettings .head small{display:block;margin-top:4px;color:#71838a;font-size:11px}
#grMatchSettings .close{width:38px;height:38px;border:0;border-radius:12px;background:#eef3f5;color:#29434d;font-size:22px}
#grMatchSettings .section-label{margin:18px 0 9px;color:#71828b;font-size:10px;font-weight:900;letter-spacing:1.4px}
#grMatchSettings .setting-row{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-top:1px solid #edf1f2;color:#253f49;font-size:13px;font-weight:750}
#grMatchSettings .hint-result{margin:8px 0 0;padding:11px 12px;border-radius:12px;background:#eef6f3;color:#315451;font-size:11px;font-weight:750;line-height:1.5;min-height:38px;display:flex;align-items:center}
#grMatchSettings .hint-result.active{background:#e2f5ee;color:#176b5f}
#grMatchSettings .sound-toggle{width:48px;height:29px;border:0;border-radius:20px;background:#dce5e7;padding:3px;text-align:left}
#grMatchSettings .sound-toggle:after{content:"";display:block;width:23px;height:23px;border-radius:50%;background:#fff;box-shadow:0 1px 5px #1122;transition:transform .18s}
#grMatchSettings .sound-toggle.on{background:#18a99c}
#grMatchSettings .sound-toggle.on:after{transform:translateX(19px)}
#grMatchSettings .theme-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
#grMatchSettings .theme-choice{border:2px solid #e3eaed;border-radius:15px;padding:7px 5px 9px;background:#fff;color:#314751;font-size:10px;font-weight:850}
#grMatchSettings .theme-choice.selected{border-color:#18a99c;box-shadow:0 0 0 2px #18a99c22}
#grMatchSettings .theme-preview{height:44px;border-radius:10px;margin-bottom:7px;border:1px solid #0001;position:relative;overflow:hidden}
#grMatchSettings .theme-preview:before{content:"";position:absolute;inset:7px 9px;border:2px solid var(--preview-grid);border-radius:4px;background:linear-gradient(135deg,var(--preview-a),var(--preview-b))}
#grMatchSettings .theme-preview:after{content:"";position:absolute;width:8px;height:8px;border-radius:50%;background:#c9ff8c;left:15px;bottom:12px;box-shadow:22px -11px 0 #ffb27b}
#grMatchSettings .actions,#grVictory .actions{display:grid;gap:8px;margin-top:18px}
#grMatchSettings .action-btn,#grVictory .action-btn{width:100%;min-height:48px;border:0;border-radius:14px;background:#18a99c;color:white;font-size:12px;font-weight:900;letter-spacing:.7px}
#grMatchSettings .action-btn.secondary,#grVictory .action-btn.secondary{background:#edf3f3;color:#28434a}
#grVictory{z-index:10120;background:radial-gradient(circle at 50% 34%,rgba(153,255,190,.25),rgba(7,14,24,.78) 65%)}
#grVictory .panel{text-align:center;position:relative;overflow:hidden;padding:28px 20px 20px;animation:grVictoryIn .58s cubic-bezier(.16,1.4,.3,1) both}
#grVictory .glow{position:absolute;width:230px;height:230px;left:50%;top:-120px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle,#a6f3c8aa,transparent 70%);pointer-events:none}
#grVictory .medal{position:relative;margin:0 auto 13px;width:86px;height:86px;border-radius:28px;display:grid;place-items:center;font-size:42px;color:#fff;background:linear-gradient(145deg,#ffe18a,#d58d28);box-shadow:0 12px 30px #dca64255;animation:grMedalFloat 2.4s ease-in-out infinite}
#grVictory .title{position:relative;font-size:28px;line-height:1.05;font-weight:1000;letter-spacing:1px;color:#1c3c42}
#grVictory .subtitle{position:relative;margin:10px 0 0;color:#6b8185;font-size:12px;line-height:1.5}
#grVictory .confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#grVictory .confetti i{position:absolute;top:-18px;width:7px;height:12px;border-radius:3px;background:var(--c);left:var(--x);animation:grConfetti 2.5s ease-in var(--d) both}
@keyframes grPanelIn{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}
@keyframes grVictoryIn{0%{opacity:0;transform:translateY(20px) scale(.78)}70%{transform:translateY(-4px) scale(1.025)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes grMedalFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-7px) rotate(4deg)}}
@keyframes grConfetti{0%{transform:translateY(-10px) rotate(0deg);opacity:0}10%{opacity:1}100%{transform:translateY(360px) rotate(540deg);opacity:0}}
body[data-gr-palette="white"]{--gm-accent:#66839f}
body[data-gr-palette="white"] .app{background:#f4f7fb!important;color:#25384b!important}
body[data-gr-palette="white"] .player-card,body[data-gr-palette="white"] .turn-line,body[data-gr-palette="white"] .action-card{background:#fff!important;border-color:#dbe4ed!important;color:#25384b!important}
body[data-gr-palette="white"] .turn-line{background:#e8eff6!important}
body[data-gr-palette="white"] .action,body[data-gr-palette="white"] .icon-btn{background:#f7f9fc!important;color:#2d4960!important;border-color:#cddae7!important}
body[data-gr-palette="black"]{--gm-accent:#6689bd}
body[data-gr-palette="black"] .app{background:#0b111c!important;color:#e5edf8!important}
body[data-gr-palette="black"] .player-card,body[data-gr-palette="black"] .turn-line,body[data-gr-palette="black"] .action-card{background:#141e2e!important;border-color:#2b3c55!important;color:#e1eaf6!important}
body[data-gr-palette="black"] .turn-line{background:#17263a!important}
body[data-gr-palette="black"] .action,body[data-gr-palette="black"] .icon-btn{background:#1b2a40!important;color:#e8f1ff!important;border-color:#344c6b!important}
body[data-gr-palette="blue"]{--gm-accent:#1766b5}
body[data-gr-palette="blue"] .app{background:#e8f2ff!important;color:#123b65!important}
body[data-gr-palette="blue"] .player-card,body[data-gr-palette="blue"] .turn-line,body[data-gr-palette="blue"] .action-card{background:#f7fbff!important;border-color:#c1d9f3!important;color:#123b65!important}
body[data-gr-palette="blue"] .turn-line{background:#d7eaff!important}
body[data-gr-palette="blue"] .action,body[data-gr-palette="blue"] .icon-btn{background:#f5faff!important;color:#174e86!important;border-color:#aacbeb!important}
body[data-gr-palette="black"] #grMatchSettings .panel,body[data-gr-palette="black"] #grVictory .panel{background:#121d2c;color:#e6effc;border-color:#31445f}
body[data-gr-palette="black"] #grMatchSettings .head small,body[data-gr-palette="black"] #grMatchSettings .section-label,body[data-gr-palette="black"] #grVictory .subtitle{color:#98aac3}
body[data-gr-palette="black"] #grMatchSettings .setting-row{color:#e6effc;border-color:#2b3d54}
body[data-gr-palette="black"] #grMatchSettings .theme-choice{background:#1b2a40;color:#e6effc;border-color:#334965}
body[data-gr-palette="blue"] #grMatchSettings .panel,body[data-gr-palette="blue"] #grVictory .panel{background:#f7fbff;color:#123b65;border-color:#c4d9f0}
body[data-gr-palette="blue"] #grMatchSettings .setting-row{color:#123b65;border-color:#dbe9f7}
@media(prefers-reduced-motion:reduce){#grMatchSettings *,#grVictory *{animation:none!important;transition:none!important}}
`;
document.head.appendChild(style);

const settings=document.createElement('section');
settings.id='grMatchSettings';
settings.setAttribute('role','dialog');
settings.setAttribute('aria-modal','true');
settings.setAttribute('aria-label','Настройки матча');
settings.innerHTML='<div class="panel"><div class="head"><div><b>НАСТРОЙКИ</b><small>Управление и оформление партии</small></div><button class="close" type="button" data-settings-close aria-label="Закрыть">×</button></div><div class="section-label">ЗВУК</div><div class="setting-row"><span>Звуковые сигналы</span><button class="sound-toggle" id="grMatchSound" type="button" aria-label="Включить или выключить звук"></button></div><div class="section-label">ТАКТИЧЕСКАЯ ПОМОЩЬ</div><button class="action-btn secondary" type="button" id="grHintButton">ПОЛУЧИТЬ ПОДСКАЗКУ</button><p class="hint-result" id="grHintResult">Подсказка проанализирует маршрут и предложит сильный ход.</p><div class="section-label">ТЕМА ИГРЫ</div><div class="theme-grid"><button class="theme-choice" data-theme="white" type="button"><div class="theme-preview" style="--preview-a:#f8fafc;--preview-b:#cbd7e4;--preview-grid:#8298ae"></div>БЕЛАЯ</button><button class="theme-choice" data-theme="black" type="button"><div class="theme-preview" style="--preview-a:#17202d;--preview-b:#050a12;--preview-grid:#7390b0"></div>ЧЁРНАЯ</button><button class="theme-choice" data-theme="blue" type="button"><div class="theme-preview" style="--preview-a:#b8ddff;--preview-b:#234f85;--preview-grid:#27527f"></div>СИНЯЯ</button></div><div class="actions"><button class="action-btn" type="button" data-settings-close>ПРОДОЛЖИТЬ ПАРТИЮ</button><button class="action-btn secondary" type="button" id="grExitMatch">В ГЛАВНОЕ МЕНЮ</button></div></div>';
document.body.appendChild(settings);

const victory=document.createElement('section');
victory.id='grVictory';
victory.setAttribute('role','dialog');
victory.setAttribute('aria-modal','true');
victory.setAttribute('aria-label','Результат партии');
victory.innerHTML='<div class="panel"><div class="glow"></div><div class="confetti" id="grConfetti"></div><div class="medal" id="grVictoryMedal">★</div><div class="title" id="grVictoryTitle">ПОБЕДА!</div><p class="subtitle" id="grVictorySubtitle">Отличная тактика. Ты первым добрался до финиша.</p><div class="actions"><button class="action-btn" type="button" id="grPlayAgain">ЕЩЁ ПАРТИЮ</button><button class="action-btn secondary" type="button" id="grVictoryMenu">В ГЛАВНОЕ МЕНЮ</button></div></div>';
document.body.appendChild(victory);

function renderSettings(){
  const selected=api().getBoardTheme?.()||'white';
  settings.querySelectorAll('[data-theme]').forEach(button=>button.classList.toggle('selected',button.dataset.theme===selected));
  const sound=!!api().getSoundEnabled?.();
  $('grMatchSound').classList.toggle('on',sound);
  $('grMatchSound').setAttribute('aria-pressed',String(sound));
}
function closeSettings(resume=true){
  settings.classList.remove('open');
  if(resume)api().resumeGame?.();
}
function openSettings(){
  api().pauseGame?.();
  renderSettings();
  settings.classList.add('open');
}
settings.addEventListener('click',event=>{
  if(event.target===settings||event.target.closest('[data-settings-close]')){closeSettings(true);return;}
  if(event.target.closest('[data-theme]')){
    const button=event.target.closest('[data-theme]');
    api().setBoardTheme?.(button.dataset.theme);
    renderSettings();
  }
});
$('grMatchSound').addEventListener('click',()=>{
  api().setSoundEnabled?.(!api().getSoundEnabled?.());
  renderSettings();
});
$('grHintButton').addEventListener('click',()=>{
  const output=$('grHintResult'),hint=api().getTacticalHint?.();
  output.textContent=hint?.label||'Подсказка сейчас недоступна. Начни свой ход или дождись очереди.';
  output.classList.toggle('active',!!hint);
});
$('grExitMatch').addEventListener('click',()=>{
  closeSettings(false);
  document.body.classList.remove('gr-match-active');
  window.GALRUSH_UI?.openMenu?.('home');
});
function makeConfetti(){
  const host=$('grConfetti');host.innerHTML='';
  const palette=['#d7f58c','#18a99c','#ffd36b','#82c8ff','#f3a5bb','#ffffff'];
  for(let i=0;i<32;i++){
    const bit=document.createElement('i');
    bit.style.setProperty('--x',(Math.random()*100)+'%');
    bit.style.setProperty('--c',palette[i%palette.length]);
    bit.style.setProperty('--d',(Math.random()*.55)+'s');
    host.appendChild(bit);
  }
}
function showVictory(who){
  const win=who==='you';
  $('grVictoryTitle').textContent=win?'ПОБЕДА!':'ПАРТИЯ ЗАВЕРШЕНА';
  $('grVictorySubtitle').textContent=win?'Ты первым добрался до финиша. Отличная тактика!':'Соперник оказался впереди. Попробуй другую стратегию.';
  $('grVictoryMedal').textContent=win?'♛':'★';
  victory.classList.toggle('is-loss',!win);
  makeConfetti();
  victory.classList.add('open');
}
$('grPlayAgain').addEventListener('click',()=>{
  victory.classList.remove('open');
  document.body.classList.add('gr-match-active');
  $('resetBtn')?.click();
});
$('grVictoryMenu').addEventListener('click',()=>{
  victory.classList.remove('open');
  document.body.classList.remove('gr-match-active');
  window.GALRUSH_UI?.openMenu?.('home');
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&settings.classList.contains('open'))closeSettings(true);
});
const menuButton=$('grMenuButton');
if(menuButton){
  const gear=menuButton.cloneNode(false);
  gear.id='grMenuButton';gear.type='button';gear.innerHTML='<span aria-hidden="true">⚙</span>';
  gear.title='Настройки';gear.setAttribute('aria-label','Открыть настройки матча');
  menuButton.replaceWith(gear);
  gear.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();openSettings();});
}
document.body.dataset.grPalette=api().getBoardTheme?.()||'classic';
window.GALRUSH_UI=Object.assign(window.GALRUSH_UI||{},{openSettings,showVictory});
})();