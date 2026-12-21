(() => {
'use strict';
const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const STREAK_KEY='galrush_streak_v1';
const MILESTONES=[3,7,14,30,50,100,200,365];
const day=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
let menu,body,nav,streak;
const style=document.createElement('style');
style.textContent=`
#grMainMenu .body{padding-bottom:92px!important}
#grMainMenu .gr-bottom-nav{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:9px 5px calc(9px + env(safe-area-inset-bottom));border-top:1px solid #dce8e4;background:rgba(248,251,249,.96);backdrop-filter:blur(14px);position:sticky;bottom:0;z-index:4}
#grMainMenu .gr-bottom-nav button{min-height:48px;border:0;border-radius:13px;background:transparent;color:#738783;font:800 10px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
#grMainMenu .gr-bottom-nav button span{font-size:18px;line-height:1}
#grMainMenu .gr-bottom-nav button.active{background:#e5f5ef;color:#138c80}
#grMainMenu .gr-streak{display:inline-flex;align-items:center;gap:6px;margin-left:6px;padding:6px 9px;border:1px solid #f1d8a6;border-radius:999px;background:#fff8e9;color:#9a6416;font-size:10px;font-weight:900;white-space:nowrap}
#grMainMenu .gr-streak.muted{background:#f1f4f3;border-color:#e0e8e4;color:#80918b}
#grMainMenu .gr-rating-card{padding:18px;border:1px solid #dce8e4;border-radius:18px;background:#fff;margin-bottom:10px}
#grMainMenu .gr-rating-number{font-size:42px;font-weight:950;letter-spacing:-2px;color:#183d4b}
#grMainMenu .gr-rating-note{padding:12px;border-radius:12px;background:#f1f6f4;color:#657b77;font-size:11px;line-height:1.55}
#grMainMenu .gr-profile-actions{display:grid;gap:9px}
#grMainMenu .gr-profile-actions button{min-height:52px;padding:12px;border:1px solid #dce8e4;border-radius:13px;background:#fff;color:#1b4549;text-align:left;font-weight:800}
@media(prefers-reduced-motion:reduce){#grMainMenu .gr-bottom-nav *{transition:none!important}}
`;
document.head.appendChild(style);
function ensure(){
 menu=$('grMainMenu');body=$('grMenuBody');
 if(!menu||!body)return false;
 if(!nav){
  nav=document.createElement('nav');nav.className='gr-bottom-nav';nav.setAttribute('aria-label','Основная навигация');
  nav.innerHTML='<button type="button" data-gr-tab="home"><span>⌂</span>Главная</button><button type="button" data-gr-tab="rating"><span>♜</span>Рейтинг</button><button type="button" data-gr-tab="profile"><span>♙</span>Профиль</button>';
  menu.querySelector('.shell')?.appendChild(nav);
  nav.addEventListener('click',e=>{const b=e.target.closest('[data-gr-tab]');if(b)select(b.dataset.grTab)});
 }
 const top=menu.querySelector('.top');
 if(top&&!streak){
  streak=document.createElement('span');streak.className='gr-streak muted';streak.id='grStreak';streak.textContent='♨ 0';
  top.querySelector('.brand')?.appendChild(streak);
 }
 refreshStreak();
 return true;
}
function streakData(){return read(STREAK_KEY,{count:0,lastPlayed:null,claimed:[]})}
function refreshStreak(){
 if(!streak)return;
 const s=streakData(),played=s.lastPlayed===day();
 const label=(played?'🔥 ':'♨ ')+(Number(s.count)||0);
 const title=played?'Серия дней: '+s.count:'Сыграй партию сегодня, чтобы поддержать серию';
 if(streak.classList.contains('muted')===played)streak.classList.toggle('muted',!played);
 if(streak.textContent!==label)streak.textContent=label;
 if(streak.title!==title)streak.title=title;
}
function recordPlayedDay(){
 const s=streakData(),today=day();
 if(s.lastPlayed===today)return;
 s.count=s.lastPlayed===yesterday()?Math.max(0,Number(s.count)||0)+1:1;
 s.lastPlayed=today;
 s.claimed=Array.isArray(s.claimed)?s.claimed:[];
 const milestone=MILESTONES.find(n=>n===s.count&&!s.claimed.includes(n));
 if(milestone)s.claimed.push(milestone);
 write(STREAK_KEY,s);refreshStreak();
 if(milestone){
  const toast=document.createElement('div');toast.textContent='🔥 Серия '+milestone+' дня!';toast.style.cssText='position:fixed;z-index:11000;left:50%;top:calc(env(safe-area-inset-top) + 18px);transform:translateX(-50%);padding:13px 18px;border-radius:14px;background:#173f45;color:#fff;font:800 13px system-ui;box-shadow:0 12px 30px #102b3433';
  document.body.appendChild(toast);setTimeout(()=>toast.remove(),2600);
 }
}
function select(tab){
 if(!ensure())return;
 if(tab==='home'){window.GALRUSH_UI?.openMenu?.('home');}
 else if(tab==='rating'){window.GALRUSH_UI?.openMenu?.('home');renderRating();}
 else if(tab==='profile'){
  window.GALRUSH_UI?.closeMenu?.(false);
  setTimeout(()=>$('profileButton')?.click(),80);
 }
 nav.querySelectorAll('[data-gr-tab]').forEach(b=>b.classList.toggle('active',b.dataset.grTab===tab));
}
function renderRating(){
 if(!ensure())return;
 const p=read('galrush_profile_v1',{}),rating=Math.max(0,Number(p.rating)||500),stats=p.stats||{};
 body.innerHTML='<div class="view-head"><button class="back" data-gr-back aria-label="Назад">‹</button><div><h2>Рейтинг</h2><small>Твои результаты и соревновательный прогресс</small></div></div><section class="gr-rating-card"><div class="eyebrow">ЛИЧНЫЙ РЕЙТИНГ НА ЭТОМ УСТРОЙСТВЕ</div><div class="gr-rating-number">'+rating+'</div><p style="margin:2px 0;color:#6b817d;font-size:11px">Очки локального профиля</p></section><div class="stat-grid"><div class="stat"><small>PvP-ИГРЫ</small><b>'+Math.max(0,Number(stats.pvpMatches)||0)+'</b></div><div class="stat"><small>ПОБЕДЫ</small><b>'+Math.max(0,Number(stats.pvpWins)||0)+'</b></div><div class="stat"><small>СЕРИЯ ДНЕЙ</small><b>'+streakData().count+'</b></div><div class="stat"><small>ОПЫТ</small><b>'+Math.max(0,Number(p.xp)||0)+' XP</b></div></div><p class="gr-rating-note" style="margin-top:12px">Глобальная таблица и рейтинговый подбор появятся после подключения серверного PvP. Сейчас это локальные данные устройства — они не публикуются и не синхронизируются между игроками.</p>';
 body.querySelector('[data-gr-back]')?.addEventListener('click',()=>window.GALRUSH_UI?.openMenu?.('home'));
 nav.querySelectorAll('[data-gr-tab]').forEach(b=>b.classList.toggle('active',b.dataset.grTab==='rating'));
}
document.addEventListener('click',e=>{
 if(e.target.closest('#grMenuBody [data-action="start"]'))recordPlayedDay();
 if(e.target.closest('#grMenuBody [data-action="resume"]'))recordPlayedDay();
});
const boot=()=>{ensure()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();
})();
