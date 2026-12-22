(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const PROFILE_KEY = 'galrush_v2_profile_v1';
  const readProfile = () => { try { return JSON.parse(localStorage.getItem(PROFILE_KEY)||'{}')||{}; } catch { return {}; } };
  let root=null, screen=null, nav=null, activeView='home', observer=null;
  const css = [
    '#grV2{--g29-blue:#1d63ed;--g29-ink:#17263d;--g29-muted:#75839a;--g29-line:#e4eaf2;--g29-bg:#f6f8fc!important}',
    '#grV2 .g2-app{background-color:#f6f8fc!important;background-image:linear-gradient(rgba(53,99,164,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(53,99,164,.045) 1px,transparent 1px)!important;background-size:22px 22px!important;padding-top:calc(8px + env(safe-area-inset-top))!important}',
    '#grV2 .g2-top{height:61px!important;display:grid!important;grid-template-columns:1fr minmax(0,1.5fr) 1fr!important;gap:7px!important;align-items:center!important}',
    '#grV2 .gr29-pill{min-height:34px!important;padding:0 10px!important;border:1px solid #e4eaf2!important;border-radius:999px!important;background:#fff!important;color:#566a86!important;font-size:10px!important;font-weight:900!important;white-space:nowrap!important}',
    '#grV2 .gr29-brand{display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;gap:3px!important;min-width:0!important}',
    '#grV2 .gr29-brand-mark{width:28px;height:26px;display:grid;place-items:center;border-radius:8px;background:linear-gradient(145deg,#2c79ff,#1857d5);color:white;font-size:17px;font-weight:1000}',
    '#grV2 .gr29-brand b{font-size:19px!important;line-height:1!important;letter-spacing:-.7px!important;color:#17335c!important;font-weight:1000!important}',
    '#grV2 .gr29-brand small{font-size:7px!important;letter-spacing:1.45px!important;color:#71829b!important;font-weight:950!important}',
    '#grV2 .gr29-status{display:inline-flex!important;align-items:center!important;gap:5px!important;border:1px solid #e4eaf2!important;background:#fff!important;border-radius:999px!important;padding:4px 8px!important;color:#6d7f96!important;font-size:7px!important;font-weight:900!important;margin-top:2px!important}',
    '#grV2 .gr29-status i{width:6px;height:6px;border-radius:50%;background:#21b47a}',
    '#grV2 .g2-icon{display:none!important}#grV2.match .g2-icon{display:grid!important}',
    '#grV2 .g2-nav{grid-template-columns:repeat(3,1fr)!important;gap:7px!important;padding:7px!important;background:rgba(255,255,255,.96)!important;border:1px solid #e3eaf3!important;border-radius:19px!important;box-shadow:0 -4px 20px rgba(30,65,112,.04)!important;backdrop-filter:blur(15px)!important}',
    '#grV2 .g2-nav button{min-height:48px!important;border-radius:14px!important;font-size:9px!important;color:#8996a8!important}',
    '#grV2 .g2-nav button span{font-size:19px!important}#grV2 .g2-nav button.active{background:#eaf1ff!important;color:#1d63ed!important}',
    '#grV2 .gr29-home{display:grid;gap:12px;padding:2px 0 10px!important}',
    '#grV2 .gr29-progress{display:grid;grid-template-columns:38px minmax(0,1fr) auto;align-items:center;gap:10px;padding:12px 13px;background:#fff;border:1px solid #e4eaf2;border-radius:18px;box-shadow:0 6px 20px rgba(31,67,118,.05)}',
    '#grV2 .gr29-check{width:34px;height:34px;display:grid;place-items:center;border-radius:11px;background:#e8f8ef;color:#19985d;font-size:19px;font-weight:1000}',
    '#grV2 .gr29-progress-copy{min-width:0}#grV2 .gr29-progress-copy b{display:block;color:#223650;font-size:12px;font-weight:950}#grV2 .gr29-progress-copy small{display:block;color:#8a98ab;margin-top:3px;font-size:9px}',
    '#grV2 .gr29-progress-track{height:6px;background:#eef2f6;border-radius:99px;overflow:hidden;margin-top:8px}#grV2 .gr29-progress-track i{height:100%;display:block;border-radius:99px;background:linear-gradient(90deg,#23b77b,#53d69c)}',
    '#grV2 .gr29-progress-state{font-size:8px;font-weight:950;color:#1c9a65;white-space:nowrap}',
    '#grV2 .gr29-fast{display:flex;align-items:center;gap:13px;width:100%;min-height:82px;padding:15px 16px;text-align:left;border:0;border-radius:21px;background:linear-gradient(120deg,#1d63ed,#3b86ff 70%,#5298ff);color:#fff;box-shadow:0 12px 25px rgba(29,99,237,.22)}',
    '#grV2 .gr29-fast-ico{width:42px;height:42px;display:grid;place-items:center;flex:none;border-radius:14px;background:#ffffff25;color:#ffe27a;font-size:24px}',
    '#grV2 .gr29-fast-copy{flex:1;min-width:0}#grV2 .gr29-fast-copy b{display:block;font-size:16px;font-weight:950}#grV2 .gr29-fast-copy small{display:block;margin-top:4px;color:#e3edff;font-size:10px;font-weight:650}#grV2 .gr29-arrow{font-size:23px;font-weight:700}',
    '#grV2 .gr29-tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '#grV2 .gr29-tile{min-height:112px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:10px;padding:13px;border:0;border-radius:19px;text-align:left;color:#fff;background:linear-gradient(145deg,#246ff2,#1c58d8);box-shadow:0 8px 18px rgba(29,99,237,.14)}',
    '#grV2 .gr29-tile:nth-child(2){background:linear-gradient(145deg,#397ef1,#2b68df)}#grV2 .gr29-tile:disabled{opacity:.68;filter:saturate(.6);box-shadow:none}',
    '#grV2 .gr29-tile-ico{width:34px;height:34px;display:grid;place-items:center;border-radius:11px;background:#ffffff24;font-size:19px}',
    '#grV2 .gr29-tile b{font-size:12px;font-weight:950;display:block}#grV2 .gr29-tile small{display:block;margin-top:3px;color:#e4edff;font-size:9px;line-height:1.35}',
    '#grV2 .gr29-label{margin:1px 2px -3px;color:#8593a6;font-size:8px;font-weight:950;letter-spacing:1.35px}',
    '#grV2 .gr29-links{display:grid;gap:8px}',
    '#grV2 .gr29-link{display:flex;align-items:center;gap:11px;min-height:55px;width:100%;padding:10px 12px;border:1px solid #e4eaf2;border-radius:16px;background:#fff;color:#223650;text-align:left;box-shadow:0 5px 15px rgba(31,67,118,.045)}',
    '#grV2 .gr29-link-ico{width:34px;height:34px;display:grid;place-items:center;flex:none;border-radius:11px;background:#edf3ff;color:#246be8;font-size:17px}',
    '#grV2 .gr29-link-copy{flex:1;min-width:0}#grV2 .gr29-link-copy b{display:block;font-size:11px;font-weight:900}#grV2 .gr29-link-copy small{display:block;margin-top:3px;color:#8592a5;font-size:9px}#grV2 .gr29-chevron{color:#9aa8ba;font-size:19px}',
    '#grV2 .gr29-social{text-align:center;padding:4px 2px 0}#grV2 .gr29-social-title{color:#8b99aa;font-size:8px;letter-spacing:1.4px;font-weight:950;margin-bottom:8px}#grV2 .gr29-social-row{display:flex;justify-content:center;gap:9px}',
    '#grV2 .gr29-social-row button{width:37px;height:37px;border:1px solid #e4eaf2;border-radius:12px;background:#fff;color:#46617f;font-size:13px;font-weight:1000}',
    '#grV2 .gr29-footer{display:flex;justify-content:center;flex-wrap:wrap;gap:5px 10px;color:#8593a6;font-size:8px}#grV2 .gr29-footer button,#grV2 .gr29-footer a{border:0;background:transparent;padding:0;color:#6e829d;text-decoration:underline;text-underline-offset:2px;font:inherit}',
    '#grV2 .gr29-faq{padding:12px 13px;background:#fff;border:1px solid #e4eaf2;border-radius:16px}#grV2 .gr29-faq b{display:block;font-size:11px;color:#233851}#grV2 .gr29-faq p{margin:5px 0 0;color:#7e8da2;font-size:9px;line-height:1.5}',
    '#grV2 .gr29-notice{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:20px;background:rgba(19,38,64,.28);backdrop-filter:blur(7px)}#grV2 .gr29-notice-card{width:min(100%,360px);padding:19px;border-radius:22px;border:1px solid #e3eaf3;background:#fff;box-shadow:0 18px 48px rgba(24,56,102,.14);text-align:center}#grV2 .gr29-notice-card h3{margin:0 0 7px;color:#20344a;font-size:17px}#grV2 .gr29-notice-card p{margin:0 0 14px;color:#718299;font-size:11px;line-height:1.5}#grV2 .gr29-notice-card button{min-height:40px;padding:0 16px;border:0;border-radius:12px;background:#1d63ed;color:white;font-size:10px;font-weight:900}',
    '@media(max-width:390px){#grV2 .g2-app{padding-left:10px!important;padding-right:10px!important}#grV2 .gr29-brand b{font-size:17px!important}#grV2 .gr29-tiles{gap:8px}#grV2 .gr29-tile{min-height:105px;padding:11px}#grV2 .gr29-fast{min-height:76px;padding:13px}#grV2 .gr29-progress{padding:10px}}'
  ].join('\n');

  function notice(title,message) {
    let modal=$('.gr29-notice',root);
    if(!modal) {
      modal=document.createElement('div');modal.className='gr29-notice';
      modal.innerHTML='<div class="gr29-notice-card" role="dialog" aria-modal="true"><h3></h3><p></p><button type="button">ПОНЯТНО</button></div>';
      root.appendChild(modal);
    }
    $('h3',modal).textContent=title;$('p',modal).textContent=message;
    modal.querySelector('button').onclick=()=>modal.remove();
    modal.onclick=e=>{if(e.target===modal)modal.remove();};
  }
  function homeMarkup() {
    const p=readProfile(),wins=Math.max(0,Number(p.practiceWins)||0),progress=Math.min(3,wins),done=progress>=3;
    return '<section class="gr29-home">'+
      '<header class="gr29-greeting"><div><small>GAL RUSH · ТАКТИЧЕСКАЯ АРЕНА</small><h2>Пора сделать ход</h2><p>Продумай путь. Перехвати инициативу.</p></div><span class="gr29-live"><i></i> ГОТОВ К ИГРЕ</span></header>'+
      '<article class="gr29-progress"><span class="gr29-check">'+(done?'✓':'✦')+'</span><div class="gr29-progress-copy"><b>Недельная цель · 3 победы</b><div class="gr29-progress-track"><i style="width:'+(progress/3*100)+'%"></i></div><small>'+progress+' из 3 побед · прогресс на этом устройстве</small></div><strong class="gr29-progress-state">'+(done?'Выполнено':'В процессе')+'</strong></article>'+
      '<button class="gr29-fast" type="button" data-act="new"><span class="gr29-fast-ico">♟</span><span class="gr29-fast-copy"><b>Быстрая партия</b><small>Сразись с ИИ · выбери сложность перед стартом</small></span><span class="gr29-arrow">›</span></button>'+
      '<div class="gr29-label">ВЫБЕРИ СОПЕРНИКА</div><div class="gr29-tiles"><button class="gr29-tile" type="button" data-act="local"><span class="gr29-tile-ico">♧</span><span><b>Друг рядом</b><small>Два игрока на одном устройстве</small></span><span class="gr29-tile-foot">ЛОКАЛЬНАЯ ИГРА</span></button><button class="gr29-tile" type="button" data-gr29-online><span class="gr29-tile-ico">◎</span><span><b>Онлайн с другом</b><small>Комната по приглашению или коду</small></span><span class="gr29-tile-foot">БЕТА · ДРУЗЬЯ</span></button></div>'+
      '<div class="gr29-label">ТРЕНИРОВКА И ОБУЧЕНИЕ</div><div class="gr29-links">'+
      '<button class="gr29-link" type="button" data-act="infinite"><span class="gr29-link-ico">∞</span><span class="gr29-link-copy"><b>Свободная тренировка</b><small>Отрабатывай тактику без награды за матч</small></span><span class="gr29-chevron">›</span></button>'+
      '<button class="gr29-link" type="button" data-act="how"><span class="gr29-link-ico">▤</span><span class="gr29-link-copy"><b>Правила и обучение</b><small>Ходы, прыжки, барьеры и стратегия</small></span><span class="gr29-chevron">›</span></button></div>'+
      '<section class="gr29-faq"><b>ТВОЯ ТАКТИКА — ТВОЁ ПРЕИМУЩЕСТВО</b><p>Перекрывай сопернику путь, сохраняй собственный маршрут и первым доберись до противоположного края поля 9 × 9.</p></section>'+
      '<section class="gr29-coming"><div class="gr29-coming-head"><span>СКОРО В GAL RUSH</span><i>В РАЗРАБОТКЕ</i></div><div class="gr29-coming-list"><span>Случайный подбор соперника</span><span>Публичный рейтинг и турниры</span><span>Сезонные таблицы</span><span>Покупки за реальные деньги</span></div></section>'+
      '<div class="gr29-footer"><button type="button" data-gr29-help>Помощь</button><button type="button" data-gr29-terms>Условия</button><a href="./privacy-policy.html" target="_blank" rel="noopener">Конфиденциальность</a></div>'+
      '</section>';
  }
  function updateNav(tab) {
    if(!nav)return;
    const active=['quests','inventory','shop','settings'].includes(tab)?'club':tab;
    nav.querySelectorAll('button[data-tab]').forEach(button=>button.classList.toggle('active',button.dataset.tab===active));
  }
  function refreshHeader() {
    const top=$('.g2-top',root);if(!top)return;
    const p=readProfile();
    if(top.dataset.gr29Ready){
      const streak=$('.gr29-streak',top);if(streak)streak.textContent='🔥 '+Math.max(0,Number(p.streak)||0);
      const wallet=$('.gr29-wallet',top),coin=$('#coinBalance');if(wallet)wallet.textContent='◈ '+(coin?.textContent?.trim()||'GC');
      return;
    }
    top.innerHTML='<button class="gr29-pill gr29-streak" type="button" data-gr29-profile>🔥 '+Math.max(0,Number(p.streak)||0)+'</button>'+
      '<div class="gr29-brand"><span class="gr29-brand-mark">▥</span><b>GalRush</b><small>ПЕРЕКРОЙ ЕМУ ПУТЬ</small><span class="gr29-status"><i></i> ГОТОВ К ИГРЕ</span></div>'+
      '<button class="gr29-pill gr29-wallet" type="button" data-gr29-wallet>◈ '+($('#coinBalance')?.textContent?.trim()||'GC')+'</button>';
    top.dataset.gr29Ready='1';
  }
  function enhanceProfile() {
    if(!screen)return;
    const heading=[...screen.querySelectorAll('.g2-row-head')].find(node=>/ДРУГИЕ РАЗДЕЛЫ/i.test(node.textContent));
    const grid=heading?.nextElementSibling;
    if(!screen.querySelector('[data-grs-shortcut]')){
      const account=document.createElement('button');account.className='g2-secondary';account.type='button';account.dataset.grsShortcut='1';
      account.textContent='АККАУНТ · USERNAME · ДРУЗЬЯ';
      if(grid)grid.prepend(account);else screen.prepend(account);
    }
    if(!grid)return;
    const quest=grid.querySelector('[data-tab="quests"]');
    if(quest)quest.textContent='ЗАДАНИЯ И ДОСТИЖЕНИЯ';
    if(!grid.querySelector('[data-tab="settings"]')){
      const button=document.createElement('button');button.className='g2-secondary';button.dataset.tab='settings';button.textContent='НАСТРОЙКИ';grid.appendChild(button);
    }
    if(!grid.querySelector('[data-tab="inventory"]')){
      const button=document.createElement('button');button.className='g2-secondary';button.dataset.tab='inventory';button.textContent='ИНВЕНТАРЬ';grid.appendChild(button);
    }
  }
  function patchScreen() {
    if(!root||!screen||root.classList.contains('match'))return;
    if(activeView==='home'){
      if(!screen.querySelector('.gr29-home'))screen.innerHTML=homeMarkup();
      refreshHeader();
    } else if(activeView==='profile') {
      enhanceProfile();
    } else if(activeView==='shop') {
      [...screen.querySelectorAll('section')].find(node=>/Как получить GC/i.test(node.textContent))?.remove();
    }
  }
  function onClickCapture(event) {
    const tab=event.target.closest('[data-tab]');
    if(tab&&root.contains(tab)) {
      activeView=tab.dataset.tab;
      if(['home','rating','profile','quests','inventory','shop'].includes(activeView)) {
        setTimeout(()=>updateNav(activeView),0);
      }
    }
    const act=event.target.closest('[data-act]');
    if(act?.dataset.act==='menu' || act?.dataset.act==='hint') {
      // These controls are not settings. The pause panel should contain only match options and Resume.
      if(!root.classList.contains('match'))return;
    }
    if(event.target.closest('[data-gr29-profile]')){nav?.querySelector('[data-tab="profile"]')?.click();}
    if(event.target.closest('[data-gr29-online]')){event.preventDefault();window.GALRUSH_SOCIAL?.open?.('rooms');}
    if(event.target.closest('[data-grx-open-club]')){event.preventDefault();window.GALRUSH_EXPANSION?.open?.('overview');updateNav('club');}
    if(event.target.closest('[data-gr29-wallet]')){event.preventDefault();window.GALRUSH_EXPANSION?.open?.('store');updateNav('club');}
    if(event.target.closest('[data-gr29-help]'))notice('Помощь','Открой раздел «Как играть», чтобы посмотреть правила и управление.');
    if(event.target.closest('[data-gr29-terms]'))notice('Условия использования','GAL RUSH пока работает с локальным профилем. Монеты не являются деньгами и не выводятся. Глобальный рейтинг и публичные онлайн-комнаты пока недоступны.');
  }
  function attach() {
    root=$('#grV2');if(!root)return false;
    screen=$('#g2-screen',root);nav=$('#g2-nav',root);if(!screen||!nav)return false;
    if(root.dataset.gr29Installed)return true;
    root.dataset.gr29Installed='1';root.dataset.version='3.0.2';
    const style=document.createElement('style');style.id='gr-menu-2-9-style';style.textContent=css;document.head.appendChild(style);
    refreshHeader();
    nav.innerHTML='<button data-tab="home" class="active"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg><span>Главная</span></button><button data-tab="friends" type="button" data-grs-open-friends><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.5-3.2 2.4-5 6-5s5.5 1.8 6 5"/><path d="M16 5.3a3 3 0 0 1 0 5.8M18 15c1.8.6 2.8 2.1 3 4"/></svg><span>Друзья</span></button><button data-tab="club" type="button" data-grx-open-club><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v13H4z"/><path d="M8 9h8M8 12h5M8 15h7"/></svg><span>Клуб</span></button><button data-tab="profile"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M4.5 20c.7-4 3.2-6 7.5-6s6.8 2 7.5 6"/></svg><span>Профиль</span></button>';
    root.addEventListener('click',onClickCapture,true);
    observer=new MutationObserver(patchScreen);observer.observe(screen,{childList:true});
    const modalObserver=new MutationObserver(()=>{
      const modal=$('#g2-modal',root);if(!modal?.classList.contains('open'))return;
      if(!root.classList.contains('match'))modal.querySelectorAll('[data-act="hint"],[data-act="menu"]').forEach(node=>node.remove());
      else if(modal.textContent.includes('Параметры партии'))modal.querySelectorAll('[data-act="hint"],[data-act="menu"]').forEach(node=>node.remove());
    });
    const modal=$('#g2-modal',root);if(modal)modalObserver.observe(modal,{childList:true,subtree:true,attributes:true});
    patchScreen();
    document.addEventListener('galrush:club-close',()=>{if(activeView==='club'){activeView='home';updateNav('home')}});
    document.addEventListener('galrush:social-close',()=>{if(activeView==='friends'){activeView='home';updateNav('home')}});
    window.GALRUSH_RELEASE=Object.assign({},window.GALRUSH_RELEASE||{},{version:'3.5.0',features:[...(window.GALRUSH_RELEASE?.features||[]),'four-tab-navigation','club-hub','modern-home-dashboard']});
    return true;
  }
  if(!attach()) {
    const watch=new MutationObserver(()=>{if(attach())watch.disconnect();});
    watch.observe(document.documentElement,{childList:true,subtree:true});
  }
})();