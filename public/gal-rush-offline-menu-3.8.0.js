(() => {
  'use strict';
  if (!window.GALRUSH_OFFLINE_BUILD || window.GALRUSH_OFFLINE_MENU) return;

  const difficultyNames = {easy:'Лёгкая',normal:'Средняя',hard:'Сложная',expert:'Эксперт'};
  let root = null, screen = null, home = null, selectedDifficulty = 'normal', busy = false, rootObserver = null;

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
    '#grV2.gr-modal-host{position:relative!important;z-index:2147483500!important;isolation:isolate!important}',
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
    '#grV2 #grOfflineHome .gr38-arrow{font-size:25px;font-weight:500;opacity:.65}',
    '#grV2 #grOfflineHome .gr38-note{margin-top:auto;padding-top:10px;color:#8796aa;font-size:11px;line-height:1.5;text-align:center}',
    '#grV2 #grOfflineHome .gr38-status{min-height:17px;color:#b44747;font-size:12px;line-height:1.4;text-align:center}',
    '#grV2 #grOfflineHome .gr38-mode:disabled,#grV2 #grOfflineHome .gr38-level:disabled{opacity:.55;pointer-events:none}',
    '@media(min-width:620px){#grV2 #grOfflineHome{padding-left:clamp(28px,8vw,72px);padding-right:clamp(28px,8vw,72px);justify-content:center;gap:24px}#grV2 #grOfflineHome .gr38-modes{grid-template-columns:1fr 1fr}#grV2 #grOfflineHome .gr38-mode:first-child{grid-column:1/-1}}',
    '@media(max-width:360px){#grV2 #grOfflineHome{padding-left:13px;padding-right:13px;gap:17px}#grV2 #grOfflineHome .gr38-level{font-size:10px;min-height:45px}#grV2 #grOfflineHome .gr38-mode{min-height:76px;padding:11px;gap:10px}#grV2 #grOfflineHome .gr38-icon{width:42px;height:42px;font-size:21px}#grV2 #grOfflineHome .gr38-modecopy strong{font-size:14px}#grV2 #grOfflineHome .gr38-modecopy small{font-size:11px}}',
    '@media(prefers-reduced-motion:reduce){#grV2 #grOfflineHome *{transition:none!important;animation:none!important}}'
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
      '</div></section><div class="gr38-status" role="status" aria-live="polite"></div><p class="gr38-note">Работает без регистрации и подключения к интернету.</p>'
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
    home.addEventListener('click', event => {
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
      home?.removeAttribute('aria-hidden');
      home?.style.setProperty('display', 'flex', 'important');
      home?.style.setProperty('visibility', 'visible', 'important');
    };
    rootObserver = new MutationObserver(syncHome);
    rootObserver.observe(root, { attributes: true, attributeFilter: ['class', 'hidden'] });
    document.addEventListener('click', event => {
      const homeButton = event.target?.closest?.('#grV2 #g2-modal [data-act="home"]');
      if (homeButton) setTimeout(syncHome, 0);
    }, true);
    syncHome();
    window.GALRUSH_OFFLINE_MENU = Object.freeze({
      version: '3.8.0',
      start,
      getDifficulty: () => selectedDifficulty,
      getModes: () => ['ai', 'local', 'practice']
    });
    window.GALRUSH_RELEASE = Object.assign({}, window.GALRUSH_RELEASE || {}, {
      version: '3.8.0',
      edition: 'russia-offline',
      features: ['ai-match', 'local-two-player', 'free-practice', 'four-ai-difficulties']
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
