(() => {
  'use strict';
  if (!window.GALRUSH_OFFLINE_BUILD || window.GALRUSH_OFFLINE_MENU) return;

  const difficultyNames = {easy:'Лёгкая',normal:'Средняя',hard:'Сложная',expert:'Эксперт'};
  let root = null, screen = null, home = null, landing = null, splash = null, landingOpen = true, selectedDifficulty = 'normal', busy = false, rootObserver = null;
  let dailyLaunchPending = false;

  const style = document.createElement('style');
  style.id = 'galrush-offline-menu-380-style';
  style.textContent = [
    'html,body{width:100%!important;min-width:100%!important;height:100%!important;margin:0!important;overflow-x:hidden!important}',
    '#grV2:not(.match){position:fixed!important;inset:0!important;left:0!important;top:0!important;width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;margin:0!important;overflow-x:hidden!important;overflow-y:auto!important;box-sizing:border-box!important}',
    '#grV2:not(.match) .g2-app{display:block!important;width:100%!important;max-width:none!important;min-width:100%!important;min-height:100%!important;margin:0!important;box-sizing:border-box!important}',
    '#grV2:not(.match) #g2-screen{display:flex!important;flex-direction:column!important;align-items:stretch!important;width:100%!important;min-width:100%!important;max-width:none!important;height:100%!important;min-height:100%!important;margin:0!important;padding:0!important;box-sizing:border-box!important}',
    '#grV2:not(.match) #grOfflineHome{display:flex!important;position:fixed!important;inset:0!important;left:0!important;right:0!important;top:0!important;bottom:0!important;width:100vw!important;min-width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;min-height:100vh!important;min-height:100dvh!important;margin:0!important;align-self:stretch!important;flex:0 0 auto!important;overflow-x:hidden!important;overflow-y:auto!important;box-sizing:border-box!important;z-index:2147483000!important}',
'#grV2:not(.match) #grOfflineHome .gr38-modes{grid-template-columns:minmax(0,1fr)!important}',
'#grV2:not(.match) #grOfflineHome .gr38-mode:first-child{grid-column:auto!important}',
'#grV2:not(.match) #grOfflineHome{justify-content:flex-start!important}',
    '#grV2 .g2-top,#grV2 .g2-nav,#grV2 #g2-nav{display:none!important}',
    '#grV2 .g2-app{min-height:100dvh!important;padding:0!important;background:#f4f7fc!important}',
    '#grV2 #g2-screen{min-height:100dvh!important;height:auto!important;max-width:760px!important;margin:0 auto!important;padding:0!important;box-sizing:border-box!important}',
    '#grV2.gr-modal-host{position:fixed!important;inset:0!important;left:0!important;right:0!important;top:0!important;bottom:0!important;width:100vw!important;min-width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;margin:0!important;transform:none!important;box-sizing:border-box!important;z-index:2147483500!important;isolation:isolate!important}',
    '#grV2 #g2-modal{position:fixed!important;z-index:2147483647!important;isolation:isolate!important;transform:none!important}',
    '#grV2 #g2-modal .g2-modal-card,#grV2 #g2-modal .g2-dialog,#grV2 #g2-modal .g2-modal-content{position:relative!important;z-index:2147483647!important}',
    '#grV2:not(.match) #g2-screen>:not(#grOfflineHome){display:none!important}',
    '#grV2.match #grOfflineHome{display:none!important}',
    '#grV2 #grOfflineHome{display:flex;flex-direction:column;gap:22px;min-height:100dvh;padding:calc(22px + env(safe-area-inset-top)) 18px calc(22px + env(safe-area-inset-bottom));box-sizing:border-box;background:linear-gradient(180deg,#f8faff 0%,#edf3fc 100%);color:#182a44;font-family:system-ui,-apple-system,Segoe UI,sans-serif}',
    '#grV2 #grOfflineHome .gr38-brand{display:flex;align-items:center;gap:12px}',
    '#grV2 #grOfflineHome .gr38-mark{display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:14px;background:linear-gradient(145deg,#347df5,#1857d2);color:white;font-size:23px;font-weight:1000;box-shadow:0 7px 16px #2469dd2e}',
    '#grV2 #grOfflineHome .gr38-brand strong{display:block;font-size:22px;line-height:1;font-weight:1000;letter-spacing:-.7px}',
    '#grV2 #grOfflineHome .gr38-brand small{display:block;margin-top:5px;color:#7a8aa2;font-size:10px;font-weight:800;letter-spacing:1.6px}',
    '#grV2 #grOfflineHome .gr38-intro{padding:10px 0 0}',
    '#grV2 #grOfflineHome h1{margin:0;color:#1b304d;font-size:clamp(27px,7vw,34px);line-height:1.08;letter-spacing:-.9px;font-weight:1000}',
    '#grV2 #grOfflineHome .gr38-subtitle{margin:9px 0 0;color:#6e8099;font-size:14px;line-height:1.5}',
    '#grV2 #grOfflineHome .gr38-section{margin:0 0 10px;color:#72839c;font-size:11px;font-weight:950;letter-spacing:1.3px}',
    '#grV2 #grOfflineHome .gr38-difficulties{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}',
    '#grV2 #grOfflineHome .gr38-level{min-height:48px;padding:7px 3px;border:1px solid #dfe7f2;border-radius:13px;background:#fff;color:#5d708a;font:800 11px/1.2 system-ui;box-shadow:0 3px 9px #1f47730a}',
    '#grV2 #grOfflineHome .gr38-level[aria-pressed=true]{border-color:#3479ed;background:#eaf2ff;color:#205ecb;box-shadow:inset 0 0 0 1px #3479ed22}',
    '#grV2 #grOfflineHome .gr38-modes{display:grid;gap:11px}',
    '#grV2 #grOfflineHome .gr38-mode{display:flex;align-items:center;gap:14px;min-height:86px;width:100%;padding:14px;border:1px solid #dfe7f2;border-radius:19px;background:white;color:#1d334f;text-align:left;box-shadow:0 7px 18px #204a8010;transition:transform .14s ease,box-shadow .14s ease}',
    '#grV2 #grOfflineHome .gr38-mode:active{transform:scale(.985)}',
    '#grV2 #grOfflineHome .gr38-mode.primary{border-color:#286de0;background:linear-gradient(115deg,#256be3,#478af5);color:white;box-shadow:0 10px 21px #286de02c}',
    '#grV2 #grOfflineHome .gr38-icon{display:grid;place-items:center;width:48px;height:48px;flex:none;border-radius:15px;background:#edf3ff;color:#2a6fdf;font-size:25px;font-weight:900}',
    '#grV2 #grOfflineHome .gr38-mode.primary .gr38-icon{background:#ffffff25;color:#fff}',
    '#grV2 #grOfflineHome .gr38-modecopy{flex:1;min-width:0}',
    '#grV2 #grOfflineHome .gr38-modecopy strong{display:block;font-size:16px;line-height:1.2;font-weight:950}',
    '#grV2 #grOfflineHome .gr38-modecopy small{display:block;margin-top:5px;color:#7c8da5;font-size:12px;line-height:1.35}',
    '#grV2 #grOfflineHome .gr38-mode.primary .gr38-modecopy small{color:#e5efff}',
    '#grV2 #grOfflineHome .gr38-progress{display:flex;align-items:center;gap:12px;width:100%;min-height:68px;padding:11px 14px;border:1px solid #dfe7f2;border-radius:17px;background:#ffffff;color:#1d334f;text-align:left;box-shadow:0 6px 16px #204a800c}',
    '#grV2 #grOfflineHome .gr38-progress-icon{display:grid;place-items:center;width:39px;height:39px;flex:none;border-radius:12px;background:#eaf2ff;color:#286bdd;font-size:20px;font-weight:1000}',
    '#grV2 #grOfflineHome .gr38-progress-copy{flex:1;min-width:0}',
    '#grV2 #grOfflineHome .gr38-progress-copy strong{display:block;font-size:13px;font-weight:950}',
    '#grV2 #grOfflineHome .gr38-progress-copy small{display:block;margin-top:3px;color:#8291a6;font-size:10px;line-height:1.35}',
    '#grV2 #grOfflineHome .gr38-progress-arrow{color:#8da0b7;font-size:22px}',
    '#grV2 #grOfflineHome .gr38-arrow{font-size:25px;font-weight:500;opacity:.65}',
    '#grV2 #grOfflineHome .gr38-note{margin-top:auto;padding-top:10px;color:#8796aa;font-size:11px;line-height:1.5;text-align:center}',
    '#grV2 #grOfflineHome .gr38-status{min-height:17px;color:#b44747;font-size:12px;line-height:1.4;text-align:center}',
    '#grV2 #grOfflineHome .gr38-mode:disabled,#grV2 #grOfflineHome .gr38-level:disabled{opacity:.55;pointer-events:none}',
    '@media(min-width:620px){#grV2 #grOfflineHome{padding-left:clamp(28px,8vw,72px);padding-right:clamp(28px,8vw,72px);justify-content:center;gap:24px}#grV2 #grOfflineHome .gr38-modes{grid-template-columns:1fr 1fr}#grV2 #grOfflineHome .gr38-mode:first-child{grid-column:1/-1}}',
    '@media(max-width:360px){#grV2 #grOfflineHome{padding-left:13px;padding-right:13px;gap:17px}#grV2 #grOfflineHome .gr38-level{font-size:10px;min-height:45px}#grV2 #grOfflineHome .gr38-mode{min-height:76px;padding:11px;gap:10px}#grV2 #grOfflineHome .gr38-icon{width:42px;height:42px;font-size:21px}#grV2 #grOfflineHome .gr38-modecopy strong{font-size:14px}#grV2 #grOfflineHome .gr38-modecopy small{font-size:11px}}',
    '@media(prefers-reduced-motion:reduce){#grV2 #grOfflineHome *{transition:none!important;animation:none!important}}'
  ].join('\n');
  style.textContent += [
    '#grOfflineLanding{position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;box-sizing:border-box;width:100vw;height:100vh;height:100dvh;overflow:auto;padding:calc(26px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom));background:radial-gradient(ellipse at 50% 16%,#174b9b 0%,#0c2b61 42%,#071a3b 100%);color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;text-align:center}',
    '#grOfflineLanding:before,#grOfflineLanding:after{content:"";position:absolute;border:1px solid #78b9ff22;border-radius:50%;width:min(88vw,420px);aspect-ratio:1;pointer-events:none;animation:grOrbit 12s linear infinite}',
    '#grOfflineLanding:after{width:min(108vw,520px);animation-duration:18s;animation-direction:reverse}',
    '#grOfflineLanding .gr-start-icon{width:min(54vw,230px);aspect-ratio:1;object-fit:cover;border-radius:28%;box-shadow:0 22px 65px #0008,0 0 0 1px #ffffff38;animation:grLogoIn .85s cubic-bezier(.16,1,.3,1) both}',
    '#grOfflineLanding .gr-start-title{position:relative;margin:25px 0 7px;font-size:clamp(34px,10vw,52px);font-weight:1000;letter-spacing:-1.8px;line-height:1;text-shadow:0 5px 22px #0007}',
    '#grOfflineLanding .gr-start-sub{position:relative;margin:0;color:#c5dcff;font-size:11px;font-weight:850;letter-spacing:3px}',
    '#grOfflineLanding .gr-start-desc{position:relative;max-width:310px;margin:17px auto 26px;color:#d0e2ff;font-size:14px;line-height:1.55}',
    '#grOfflineLanding .gr-start-play{position:relative;width:min(100%,360px);min-height:60px;border:1px solid #b9e3ff;border-radius:18px;background:linear-gradient(110deg,#fff,#d7edff);color:#123d78;font-size:15px;font-weight:1000;letter-spacing:1.1px;box-shadow:0 12px 30px #001c4e77;transition:transform .18s,filter .18s}',
    '#grOfflineLanding .gr-start-play:active{transform:scale(.97);filter:brightness(.96)}',
    '#grOfflineLanding .gr-start-secondary{position:relative;margin-top:12px;padding:12px 18px;border:1px solid #b8d7ff55;border-radius:13px;background:#ffffff0d;color:#e5f1ff;font-size:11px;font-weight:850;letter-spacing:.8px}',
    '#grOfflineLanding .gr-start-foot{position:relative;margin-top:30px;color:#a8c9f4;font-size:10px;letter-spacing:1.3px}',
    '#grOfflineLanding .gr-start-rules{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:22px;background:#061b3bd9;backdrop-filter:blur(12px)}',
    '#grOfflineLanding .gr-start-rules-card{width:min(100%,360px);padding:22px;border:1px solid #ffffff2a;border-radius:22px;background:linear-gradient(145deg,#153f78,#0d2a55);text-align:left;box-shadow:0 24px 70px #0008}',
    '#grOfflineLanding .gr-start-rules-card h2{margin:0 0 12px;font-size:21px}#grOfflineLanding .gr-start-rules-card p{color:#d0e2ff;font-size:12px;line-height:1.6}#grOfflineLanding .gr-start-rules-card button{width:100%;min-height:44px;margin-top:10px;border:0;border-radius:12px;background:#e6f3ff;color:#123d78;font-weight:950}',
    '#grOfflineSplash{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 42%,#1764c8 0%,#0b2b65 54%,#061632 100%);transition:opacity .55s ease,visibility .55s ease}',
    '#grOfflineSplash.hide{opacity:0;visibility:hidden;pointer-events:none}',
    '#grOfflineSplash .gr-splash-core{display:flex;flex-direction:column;align-items:center;gap:19px;animation:grSplashEnter .8s cubic-bezier(.16,1,.3,1) both}',
    '#grOfflineSplash img{width:min(42vw,170px);aspect-ratio:1;border-radius:27%;box-shadow:0 18px 55px #0008,0 0 0 1px #ffffff4d;animation:grSplashPulse 1.5s ease-in-out infinite}',
    '#grOfflineSplash b{font-size:20px;letter-spacing:4px;color:#fff;font-weight:1000}',
    '#grOfflineSplash small{font-size:9px;letter-spacing:2px;color:#b8d8ff}',
    '#grOfflineSplash .gr-splash-line{width:120px;height:3px;overflow:hidden;border-radius:9px;background:#ffffff30}',
    '#grOfflineSplash .gr-splash-line i{display:block;width:45%;height:100%;border-radius:9px;background:#fff;animation:grSplashLoad 1.2s ease-in-out infinite}',
    '@keyframes grLogoIn{from{opacity:0;transform:translateY(25px) scale(.86)}to{opacity:1;transform:none}}',
    '@keyframes grSplashEnter{from{opacity:0;transform:translateY(18px) scale(.92)}to{opacity:1;transform:none}}',
    '@keyframes grSplashPulse{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-7px) scale(1.035)}}',
    '@keyframes grSplashLoad{from{transform:translateX(-130%)}to{transform:translateX(260%)}}',
    '@keyframes grOrbit{to{transform:rotate(360deg)}}',
    '@media(prefers-reduced-motion:reduce){#grOfflineLanding *,#grOfflineLanding:before,#grOfflineLanding:after,#grOfflineSplash *{animation:none!important;transition:none!important}}'
  ].join('\n');
  document.head.appendChild(style);

  function markup() {
    return [
      '<header class="gr38-brand"><span class="gr38-mark" aria-hidden="true">▥</span><span><strong>GAL RUSH</strong><small>ТАКТИЧЕСКАЯ ИГРА</small></span></header>',
      '<section class="gr38-intro"><h1>Выбери режим игры</h1><p class="gr38-subtitle">Продумай каждый ход и найди путь к победе.</p></section>',
      '<section aria-label="Сложность компьютера"><div class="gr38-section">СЛОЖНОСТЬ ИИ</div><div class="gr38-difficulties">',
      ...Object.entries(difficultyNames).map(([id,name]) => '<button type="button" class="gr38-level" data-level="' + id + '" aria-pressed="' + (id === selectedDifficulty) + '">' + name + '</button>'),
      '</div></section>',
      '<section><div class="gr38-section">РЕЖИМЫ</div><div class="gr38-modes">',
      '<button type="button" class="gr38-mode primary" data-mode="ai"><span class="gr38-icon" aria-hidden="true">♟</span><span class="gr38-modecopy"><strong>Против компьютера</strong><small>Выбери сложность и сыграй против ИИ</small></span><span class="gr38-arrow" aria-hidden="true">›</span></button>',
      '<button type="button" class="gr38-mode" data-mode="local"><span class="gr38-icon" aria-hidden="true">♙</span><span class="gr38-modecopy"><strong>Два игрока</strong><small>По очереди на одном устройстве</small></span><span class="gr38-arrow" aria-hidden="true">›</span></button>',
      '<button type="button" class="gr38-mode" data-mode="practice"><span class="gr38-icon" aria-hidden="true">∞</span><span class="gr38-modecopy"><strong>Тренировка</strong><small>Практика без ограничения барьеров</small></span><span class="gr38-arrow" aria-hidden="true">›</span></button>',
      '</div></section><button type="button" class="gr38-progress" data-offline-progress><span class="gr38-progress-icon" aria-hidden="true">★</span><span class="gr38-progress-copy"><strong>Мой прогресс</strong><small>Статистика и достижения</small></span><span class="gr38-progress-arrow" aria-hidden="true">›</span></button><div class="gr38-status" role="status" aria-live="polite"></div><p class="gr38-note">Работает без регистрации и подключения к интернету.</p>'
    ].join('');
  }

  function showStatus(message) {
    const node = home?.querySelector('.gr38-status');
    if (node) node.textContent = message || '';
  }
  function updateDifficulty() {
    home?.querySelectorAll('[data-level]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.level === selectedDifficulty));
    });
  }
  function setBusy(value) {
    busy = !!value;
    home?.querySelectorAll('button').forEach(button => { button.disabled = busy; });
    if (!busy) updateDifficulty();
  }
  function start(mode) {
    if (busy) return false;
    const isDailyLaunch = dailyLaunchPending;
    dailyLaunchPending = false;
    if (!isDailyLaunch) window.GALRUSH_DAILY_CHALLENGE?.clearActive?.();
    const v2 = window.GALRUSH_V2_API;
    const modal = root?.querySelector('#g2-modal');
    if (!v2 || typeof v2.getState !== 'function' || !modal) {
      showStatus('Игровой модуль ещё загружается. Попробуй ещё раз.');
      return false;
    }
    const action = mode === 'ai' ? 'new' : mode === 'local' ? 'local' : mode === 'practice' ? 'infinite' : null;
    const engineMode = mode === 'ai' ? 'cpu' : mode === 'local' ? 'local' : 'infinite';
    if (!action) return false;
    setBusy(true);
    showStatus('Запуск партии…');
    let started = false;
    try {
      const launcher = screen?.querySelector('[data-act="' + action + '"]');
      if (!launcher) throw new Error('Не найдена кнопка запуска режима: ' + action);
      launcher.click();
      const setup = modal.querySelector('[data-start="' + engineMode + '"]');
      if (!modal.classList.contains('open') || !setup) throw new Error('Не открылось окно настройки партии.');
      const difficulty = modal.querySelector('#g2-difficulty');
      if (difficulty && (mode === 'ai' || mode === 'practice')) {
        difficulty.value = selectedDifficulty;
        difficulty.dispatchEvent(new Event('change', { bubbles:true }));
      }
      setup.click();
      const state = v2.getState();
      started = state?.status === 'playing' &&
        (mode === 'local' ? state.mode === 'local' : state.mode === 'cpu') &&
        (mode !== 'practice' || state.infiniteWalls === true) &&
        root.classList.contains('match');
      if (!started) throw new Error('Игровой движок не перешёл в состояние партии: ' + JSON.stringify(state));
    } catch (error) {
      console.error('GAL RUSH offline match start failed:', error);
      showStatus(error?.message || 'Не удалось запустить партию. Перезапусти игру.');
    }
    requestAnimationFrame(() => {
      setBusy(false);
      if (started) {
        showStatus('');
        home?.setAttribute('aria-hidden', 'true');
      } else {
        home?.removeAttribute('aria-hidden');
      }
    });
    return started;
  }
  function attach() {
    root = document.getElementById('grV2');
    screen = root?.querySelector('#g2-screen');
    if (!root || !screen || !window.GALRUSH_V2_API?.getState) return false;
    root.classList.add('gr-modal-host');
    if (home) return true;
    home = document.createElement('main');
    home.id = 'grOfflineHome';
    home.setAttribute('aria-label', 'GAL RUSH — выбор режима');
    home.innerHTML = markup();
    screen.appendChild(home);
    landing = document.createElement('main');
    landing.id = 'grOfflineLanding';
    landing.setAttribute('aria-label','GAL RUSH — главное меню');
    landing.innerHTML = '<img class="gr-start-icon" src="./icons/icon.svg" alt="GAL RUSH"><div class="gr-start-title">GAL RUSH</div><div class="gr-start-sub">TACTICAL STRATEGY</div><p class="gr-start-desc">Продумывай ходы, ставь препятствия и опереди соперника. Твоя стратегия — твоя победа.</p><button class="gr-start-play" type="button" data-offline-play>ИГРАТЬ</button><button class="gr-start-secondary" type="button" data-offline-rules>КАК ИГРАТЬ</button><button class="gr-start-secondary" type="button" data-offline-progress>МОЙ ПРОГРЕСС</button><div class="gr-start-foot">ОФЛАЙН · БЕЗ РЕГИСТРАЦИИ</div>';
    document.body.appendChild(landing);
    splash = document.createElement('div');
    splash.id = 'grOfflineSplash';
    splash.innerHTML = '<div class="gr-splash-core"><img src="./icons/icon.svg" alt=""><b>GAL RUSH</b><small>TACTICAL STRATEGY</small><span class="gr-splash-line"><i></i></span></div>';
    document.body.appendChild(splash);
    setTimeout(() => { splash?.classList.add('hide'); setTimeout(() => splash?.remove(), 650); }, 1750);
    landing.addEventListener('click', event => {
      if (event.target.closest('[data-offline-progress]')) {
        window.GALRUSH_OFFLINE_PROGRESS?.open?.();
        return;
      }
      if (event.target.closest('[data-offline-play]')) {
        landingOpen = false;
        syncHome();
        return;
      }
      if (event.target.closest('[data-offline-rules]')) {
        const panel = document.createElement('div');
        panel.className = 'gr-start-rules';
        panel.innerHTML = '<div class="gr-start-rules-card"><h2>Как играть</h2><p>Передвигай свою фигуру по клеткам к противоположному краю поля. Ставь препятствия, чтобы замедлить соперника, но не перекрывай путь полностью. Побеждает тот, кто первым доберётся до финиша.</p><button type="button" data-rules-close>ПОНЯТНО</button></div>';
        panel.addEventListener('click', e => { if(e.target===panel||e.target.closest('[data-rules-close]')) panel.remove(); });
        landing.appendChild(panel);
      }
    });
    home.style.display = 'none';
    home.setAttribute('aria-hidden','true');
    home.addEventListener('click', event => {
      if (event.target.closest('[data-offline-progress]')) {
        window.GALRUSH_OFFLINE_PROGRESS?.open?.();
        return;
      }
      const level = event.target.closest('[data-level]');
      if (level && !busy) {
        selectedDifficulty = level.dataset.level;
        updateDifficulty();
        showStatus('');
        return;
      }
      const mode = event.target.closest('[data-mode]');
      if (mode) start(mode.dataset.mode);
    });
    const syncHome = () => {
      const inMatch = root.classList.contains('match');
      if (inMatch) {
        landingOpen = false;
        if (landing) landing.style.display = 'none';
        home?.setAttribute('aria-hidden', 'true');
        home?.style.removeProperty('display');
        home?.style.removeProperty('visibility');
        return;
      }
      root.removeAttribute('hidden');
      screen.removeAttribute('hidden');
      root.style.setProperty('display', 'block', 'important');
      root.style.setProperty('visibility', 'visible', 'important');
      root.style.setProperty('opacity', '1', 'important');
      screen.style.setProperty('display', 'flex', 'important');
      screen.style.setProperty('visibility', 'visible', 'important');
      if (landingOpen) {
        home?.setAttribute('aria-hidden','true');
        home?.style.setProperty('display','none','important');
        landing?.style.setProperty('display','flex','important');
        landing?.style.setProperty('visibility','visible','important');
      } else {
        landing?.style.setProperty('display','none','important');
        home?.removeAttribute('aria-hidden');
        home?.style.setProperty('display', 'flex', 'important');
        home?.style.setProperty('visibility', 'visible', 'important');
      }
    };
    rootObserver = new MutationObserver(syncHome);
    rootObserver.observe(root, { attributes: true, attributeFilter: ['class', 'hidden'] });
    let restartPending = false;
    const restartOfflineApp = () => {
      if (restartPending) return;
      restartPending = true;
      window.dispatchEvent(new CustomEvent('galrush:offline-restart-requested'));
      const testHandler = window.GALRUSH_OFFLINE_MENU_TEST?.onRestart;
      if (typeof testHandler === 'function') {
        try { testHandler(); } finally { restartPending = false; }
        return;
      }
      window.location.reload();
    };
    document.addEventListener('click', event => {
      const homeButton = event.target?.closest?.('#grV2 #g2-modal [data-act="home"]');
      if (homeButton) {
        landingOpen = true;
        setTimeout(syncHome, 0);
        // Let the game's home handler close its result/confirmation layers first.
        setTimeout(restartOfflineApp, 700);
      }
    }, true);
    syncHome();
    const refreshProgressSummary = () => {
      const summary = window.GALRUSH_OFFLINE_PROGRESS?.getSummary?.();
      const copy = home?.querySelector('[data-offline-progress] .gr38-progress-copy small');
      if (summary && copy) copy.textContent = (summary.rank?.title || 'Новичок') + ' · ' + summary.xp + ' XP · ' + summary.unlockedAchievements + ' достижений';
    };
    window.addEventListener('galrush:progress-updated', refreshProgressSummary);
    refreshProgressSummary();
    window.GALRUSH_OFFLINE_MENU = Object.freeze({
      version: '3.9.0',
      start,
      startDailyChallenge: (level, id) => {
        if (!window.GALRUSH_DAILY_CHALLENGE?.activate?.(id)) return false;
        selectedDifficulty = Object.prototype.hasOwnProperty.call(difficultyNames, level) ? level : 'normal';
        updateDifficulty();
        dailyLaunchPending = true;
        const started = start('ai');
        dailyLaunchPending = false;
        if (!started) window.GALRUSH_DAILY_CHALLENGE?.clearActive?.();
        return started;
      },
      setDifficulty: level => { if (!Object.prototype.hasOwnProperty.call(difficultyNames, level) || busy) return false; selectedDifficulty = level; updateDifficulty(); return true; },
      getDifficulty: () => selectedDifficulty,
      getModes: () => ['ai', 'local', 'practice']
    });
    window.GALRUSH_RELEASE = Object.assign({}, window.GALRUSH_RELEASE || {}, {
      version: '3.9.0',
      edition: 'russia-offline',
      features: ['ai-match', 'local-two-player', 'free-practice', 'four-ai-difficulties', 'local-progress', 'achievements', 'daily-challenges', 'xp-ranks']
    });
    return true;
  }
  function tryAttach() { return attach(); }
  document.addEventListener('galrush:v2-ready', tryAttach);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryAttach, { once: true });
  } else {
    tryAttach();
  }
  let attempts = 0;
  const retry = setInterval(() => {
    attempts += 1;
    if (tryAttach() || attempts >= 40) clearInterval(retry);
  }, 250);
})();
