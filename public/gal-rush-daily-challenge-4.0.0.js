(() => {
  'use strict';
  if (!window.GALRUSH_OFFLINE_BUILD || window.GALRUSH_DAILY_CHALLENGE) return;

  const levels = [
    { difficulty:'normal', title:'Точный расчёт', description:'Победи компьютер на средней сложности.', icon:'◈' },
    { difficulty:'hard', title:'Без права на ошибку', description:'Победи компьютер на сложной сложности.', icon:'◆' },
    { difficulty:'expert', title:'Проверка мастера', description:'Победи компьютер на экспертной сложности.', icon:'★' },
    { difficulty:'normal', title:'Контроль поля', description:'Победи компьютер на средней сложности.', icon:'▦' },
    { difficulty:'hard', title:'Тактический рубеж', description:'Победи компьютер на сложной сложности.', icon:'⬟' },
    { difficulty:'expert', title:'Ход легенды', description:'Победи компьютер на экспертной сложности.', icon:'✦' },
    { difficulty:'hard', title:'Финальный барьер', description:'Победи компьютер на сложной сложности.', icon:'⬢' }
  ];
  const names = { easy:'лёгкой', normal:'средней', hard:'сложной', expert:'экспертной' };
  const dateKey = date => date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
  const getToday = () => {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) / 86400000);
    const item = levels[((day % levels.length) + levels.length) % levels.length];
    const date = dateKey(now);
    return { ...item, date, id:'gr-daily-' + date, reward:150 };
  };
  let activeId = null, modal = null, retry = 0, observer = null;

  const summary = () => window.GALRUSH_OFFLINE_PROGRESS?.getSummary?.() || { dailyCompleted:0, dailyCurrentStreak:0, dailyBestStreak:0 };
  const isDone = () => {
    const today = getToday();
    return (window.GALRUSH_OFFLINE_PROGRESS?.getSummary?.().dailyCompletedDates || []).includes(today.date);
  };
  const cardMarkup = (compact=false) => {
    const today = getToday(), stats = summary(), done = isDone();
    const label = done ? 'СЕГОДНЯ ПРОЙДЕНО' : 'НАГРАДА · +' + today.reward + ' XP';
    return '<button type="button" class="' + (compact ? 'gr-start-secondary gr-daily-landing' : 'gr38-progress gr-daily-card') + '" data-gr-daily-open>' +
      (compact ? '' : '<span class="gr38-progress-icon gr-daily-icon" aria-hidden="true">' + today.icon + '</span>') +
      '<span class="' + (compact ? 'gr-daily-landing-copy' : 'gr38-progress-copy') + '"><strong>' + (compact ? 'ИСПЫТАНИЕ ДНЯ' : 'Испытание дня') + '</strong>' +
      '<small>' + (done ? 'Задача выполнена · ' : 'Победи ИИ на ' + names[today.difficulty] + ' сложности · ') + 'Серия: ' + stats.dailyCurrentStreak + ' дн.</small></span>' +
      (compact ? '<span aria-hidden="true">›</span>' : '<span class="gr38-progress-arrow" aria-hidden="true">›</span>') + '</button>';
  };
  const style = document.createElement('style');
  style.id = 'galrush-daily-challenge-style';
  style.textContent = [
    '#grV2 #grOfflineHome .gr-daily-card{border-color:#cdddf6;background:linear-gradient(110deg,#f0f6ff,#fff)}',
    '#grV2 #grOfflineHome .gr-daily-icon{background:linear-gradient(145deg,#2c73e6,#174bb5);color:#fff}',
    '#grV2 #grOfflineHome .gr-daily-card small{color:#2c6bd0!important}',
    '#grOfflineLanding .gr-daily-landing{display:flex;align-items:center;justify-content:center;gap:12px;width:min(100%,310px);min-height:48px;padding:10px 16px;border:1px solid #cdddf6;border-radius:15px;background:#edf4ff;color:#205fc9;font:800 12px system-ui;letter-spacing:.3px}',
    '#grOfflineLanding .gr-daily-landing-copy{display:grid;gap:3px;text-align:left;flex:1}',
    '#grOfflineLanding .gr-daily-landing-copy small{color:#7087a7;font-size:10px;font-weight:700;letter-spacing:0}',
    '#grDailyChallenge{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:calc(18px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box;background:#061a35d9;backdrop-filter:blur(13px);font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#1b304d}',
    '#grDailyChallenge .grdc-card{width:min(100%,420px);padding:24px;border:1px solid #ffffffad;border-radius:25px;background:linear-gradient(160deg,#fff,#f0f5fd);box-shadow:0 24px 80px #00132f66}',
    '#grDailyChallenge .grdc-top{display:flex;align-items:center;justify-content:space-between;gap:12px}',
    '#grDailyChallenge .grdc-kicker{color:#2c70dc;font-size:10px;font-weight:950;letter-spacing:1.6px}',
    '#grDailyChallenge .grdc-close{width:38px;height:38px;border:1px solid #dfe7f1;border-radius:12px;background:#fff;color:#48617e;font-size:22px}',
    '#grDailyChallenge .grdc-emblem{display:grid;place-items:center;width:66px;height:66px;margin:17px 0 15px;border-radius:20px;background:linear-gradient(145deg,#347df5,#1857d2);color:white;font-size:32px;font-weight:1000;box-shadow:0 10px 24px #2469dd35}',
    '#grDailyChallenge h2{margin:0;color:#1b304d;font-size:26px;line-height:1.08;letter-spacing:-.7px;font-weight:1000}',
    '#grDailyChallenge .grdc-desc{margin:9px 0 17px;color:#71839b;font-size:13px;line-height:1.5}',
    '#grDailyChallenge .grdc-meta{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:18px 0}',
    '#grDailyChallenge .grdc-stat{padding:12px;border:1px solid #e0e9f5;border-radius:14px;background:#fff}',
    '#grDailyChallenge .grdc-stat strong{display:block;color:#1e5fc8;font-size:17px;font-weight:1000}',
    '#grDailyChallenge .grdc-stat small{display:block;margin-top:4px;color:#8796aa;font-size:10px;font-weight:800}',
    '#grDailyChallenge .grdc-start{width:100%;min-height:52px;border:0;border-radius:15px;background:linear-gradient(110deg,#256be3,#478af5);color:#fff;font-size:13px;font-weight:950;letter-spacing:.4px;box-shadow:0 9px 20px #286de02c}',
    '#grDailyChallenge .grdc-foot{margin:12px 0 0;color:#8a99ad;font-size:10px;line-height:1.45;text-align:center}',
    '@media(max-width:360px){#grDailyChallenge .grdc-card{padding:19px}#grDailyChallenge h2{font-size:23px}}'
  ].join('\n');
  document.head.appendChild(style);

  const close = () => { modal?.remove(); modal = null; };
  const open = () => {
    close();
    const today = getToday(), stats = summary(), done = isDone();
    modal = document.createElement('section');
    modal.id = 'grDailyChallenge';
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-label','Испытание дня');
    modal.innerHTML =
      '<div class="grdc-card"><div class="grdc-top"><span class="grdc-kicker">GAL RUSH · ЕЖЕДНЕВНАЯ ЗАДАЧА</span><button type="button" class="grdc-close" data-grdc-close aria-label="Закрыть">×</button></div>' +
      '<div class="grdc-emblem" aria-hidden="true">' + today.icon + '</div><h2>' + today.title + '</h2><p class="grdc-desc">' + today.description + ' У тебя одна новая цель каждый день. Победа засчитывается один раз в день.</p>' +
      '<div class="grdc-meta"><div class="grdc-stat"><strong>' + names[today.difficulty] + '</strong><small>СЛОЖНОСТЬ ИИ</small></div><div class="grdc-stat"><strong>+' + today.reward + ' XP</strong><small>НАГРАДА ЗА ПОБЕДУ</small></div><div class="grdc-stat"><strong>' + stats.dailyCurrentStreak + ' дней</strong><small>ТЕКУЩАЯ СЕРИЯ</small></div><div class="grdc-stat"><strong>' + stats.dailyBestStreak + ' дней</strong><small>ЛУЧШАЯ СЕРИЯ</small></div></div>' +
      '<button type="button" class="grdc-start" data-grdc-start>' + (done ? 'ПОВТОРИТЬ ИСПЫТАНИЕ' : 'ПРИНЯТЬ ВЫЗОВ') + '</button><p class="grdc-foot">' + (done ? 'Сегодняшняя награда уже получена. Можно сыграть ещё раз.' : 'Победи ИИ, чтобы получить опыт и продлить серию.') + ' Работает офлайн.</p></div>';
    modal.addEventListener('click', event => {
      if (event.target === modal || event.target.closest('[data-grdc-close]')) { close(); return; }
      if (event.target.closest('[data-grdc-start]')) {
        const menu = window.GALRUSH_OFFLINE_MENU;
        if (!menu?.startDailyChallenge) return;
        const started = menu.startDailyChallenge(today.difficulty, today.id);
        if (started) close();
      }
    });
    document.body.appendChild(modal);
    modal.querySelector('[data-grdc-close]')?.focus();
    return modal;
  };

  const ensureCards = () => {
    const home = document.getElementById('grOfflineHome');
    if (home && !home.querySelector('[data-gr-daily-open]')) {
      const progress = home.querySelector('[data-offline-progress]');
      if (progress) progress.insertAdjacentHTML('beforebegin',cardMarkup(false));
    }
    const landing = document.getElementById('grOfflineLanding');
    if (landing && !landing.querySelector('[data-gr-daily-open]')) {
      const rules = landing.querySelector('[data-offline-rules]');
      if (rules) rules.insertAdjacentHTML('beforebegin',cardMarkup(true));
    }
  };
  const launch = () => {
    activeId = null;
    close();
  };
  window.GALRUSH_DAILY_CHALLENGE = Object.freeze({
    version:'4.0.0',
    getToday,
    getActiveId:() => activeId,
    activate:id => { if (id !== getToday().id) return false; activeId = id; return true; },
    clearActive:launch,
    open,
    refresh:ensureCards
  });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-gr-daily-open]')) open();
  });
  const attach = () => {
    ensureCards();
    if (!observer && document.body) {
      observer = new MutationObserver(ensureCards);
      observer.observe(document.body,{childList:true,subtree:true});
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',attach,{once:true});
  else attach();
  const interval = setInterval(() => { retry += 1; attach(); if (retry >= 40) clearInterval(interval); },250);
})();
