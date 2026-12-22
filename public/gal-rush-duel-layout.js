(() => {
  'use strict';
  if (window.GALRUSH_DUEL_LAYOUT) return;

  const style = document.createElement('style');
  style.id = 'galrush-duel-mobile-layout';
  style.textContent = [
    '#grV2.match{position:fixed!important;inset:0!important;width:100%!important;height:100vh!important;height:100dvh!important;overflow:hidden!important;box-sizing:border-box!important}',
    '#grV2.match .g2-app{display:flex!important;flex-direction:column!important;gap:clamp(4px,.65dvh,7px)!important;width:100%!important;height:100%!important;min-height:0!important;max-height:100%!important;max-width:none!important;margin:0 auto!important;padding:calc(6px + max(env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px))) calc(10px + max(env(safe-area-inset-right,0px),var(--safe-area-inset-right,0px))) calc(6px + max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))) calc(10px + max(env(safe-area-inset-left,0px),var(--safe-area-inset-left,0px)))!important;box-sizing:border-box!important;overflow:hidden!important}',
    '#grV2.match .g2-top,#grV2.match .g2-nav,#grV2.match #g2-nav{display:none!important}',
    '#grV2.match #g2-screen{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;gap:clamp(4px,.65dvh,7px)!important;width:100%!important;height:auto!important;min-height:0!important;max-height:100%!important;margin:0 auto!important;padding:0!important;overflow:hidden!important;box-sizing:border-box!important}',
    '#grV2.match .g2-match-head{display:flex!important;flex:0 0 38px!important;min-height:38px!important;align-items:center!important;gap:6px!important;padding:0 2px!important;box-sizing:border-box!important}',
    '#grV2.match .g2-match-head>:first-child{flex:1 1 auto!important;min-width:0!important;overflow:hidden!important}',
    '#grV2.match .g2-match-head button{flex:0 0 auto!important;min-width:32px!important;height:34px!important;padding:0 7px!important}',
    '#grV2.match .g2-match-head .g2-surrender{min-width:56px!important;padding:0 8px!important}',
    '#grV2.match .neo-match-meta{display:flex!important;flex:0 0 30px!important;min-height:30px!important;align-items:center!important;box-sizing:border-box!important}',
    '#grV2.match .g2-player{display:flex!important;flex:0 0 42px!important;min-height:42px!important;align-items:center!important;min-width:0!important;box-sizing:border-box!important}',
    '#grV2.match .g2-player>b{min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}',
    '#grV2.match .g2-turn{display:flex!important;flex:0 0 34px!important;min-height:34px!important;align-items:center!important;box-sizing:border-box!important}',
    '#grV2.match .g2-board-area{position:relative!important;display:flex!important;flex:1 1 0!important;min-height:0!important;height:auto!important;width:100%!important;align-items:center!important;justify-content:center!important;overflow:hidden!important;margin:0!important;padding:0!important;box-sizing:border-box!important}',
    '#grV2.match #g2-board{position:relative!important;flex:0 0 auto!important;min-width:0!important;min-height:0!important;max-width:100%!important;max-height:100%!important;aspect-ratio:1/1!important;margin:0!important;box-sizing:border-box!important;transform:none!important}',
    '#grV2.match .g2-controls{display:grid!important;flex:0 0 44px!important;min-height:44px!important;grid-template-columns:1fr 1fr!important;gap:8px!important;box-sizing:border-box!important}',
    '#grV2.match .g2-controls button{min-width:0!important;min-height:40px!important;height:100%!important;padding:0 8px!important;white-space:nowrap!important}',
    '#grV2.match .g2-hint{display:block!important;flex:0 0 auto!important;min-height:14px!important;line-height:1.25!important;margin:0!important;padding:0 2px!important;text-align:center!important}',
    '#grV2.match .g2-match-foot{display:flex!important;flex:0 0 auto!important;min-height:12px!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:0!important;padding:0 2px!important;font-size:clamp(10px,2.3vw,12px)!important;line-height:1.2!important;box-sizing:border-box!important}',
    '@media(max-height:760px){#grV2.match .g2-match-head{flex-basis:34px!important;min-height:34px!important}#grV2.match .neo-match-meta{flex-basis:27px!important;min-height:27px!important}#grV2.match .g2-player{flex-basis:38px!important;min-height:38px!important}#grV2.match .g2-turn{flex-basis:31px!important;min-height:31px!important}#grV2.match .g2-controls{flex-basis:40px!important;min-height:40px!important}#grV2.match .g2-controls button{min-height:38px!important}}',
    '@media(max-width:380px){#grV2.match .g2-app{padding-left:calc(7px + max(env(safe-area-inset-left,0px),var(--safe-area-inset-left,0px)))!important;padding-right:calc(7px + max(env(safe-area-inset-right,0px),var(--safe-area-inset-right,0px)))!important}#grV2.match .g2-match-head{gap:4px!important}#grV2.match .g2-match-head button{min-width:29px!important;padding:0 5px!important}#grV2.match .g2-match-head .g2-surrender{min-width:50px!important;padding:0 6px!important}#grV2.match .g2-player{padding-left:8px!important;padding-right:8px!important}#grV2.match .g2-controls{gap:6px!important}}',
    '@supports not (height:100dvh){#grV2.match,#grV2.match .g2-app{height:100vh!important}}'
  ].join('');
  document.head.appendChild(style);

  let root = null;
  let observedArea = null;
  let resizeObserver = null;
  let queued = false;

  function scheduleFit() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fitBoard();
    });
  }

  function fitBoard() {
    if (!root || !root.classList.contains('match')) return;
    const area = root.querySelector('#g2-screen .g2-board-area');
    const board = area && area.querySelector('#g2-board');
    if (!area || !board) return;

    if (resizeObserver && observedArea !== area) {
      resizeObserver.disconnect();
      resizeObserver.observe(area);
      observedArea = area;
    }

    const rect = area.getBoundingClientRect();
    const available = Math.floor(Math.min(rect.width, rect.height) - 2);
    if (!Number.isFinite(available) || available < 1) return;

    board.style.setProperty('width', available + 'px', 'important');
    board.style.setProperty('height', available + 'px', 'important');
    board.style.setProperty('min-width', '0', 'important');
    board.style.setProperty('min-height', '0', 'important');
    board.style.setProperty('max-width', '100%', 'important');
    board.style.setProperty('max-height', '100%', 'important');
  }

  function attach() {
    if (root) return true;
    root = document.getElementById('grV2');
    if (!root) return false;

    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(scheduleFit);
    }
    const matchObserver = new MutationObserver(scheduleFit);
    matchObserver.observe(root, { attributes:true, attributeFilter:['class'] });

    const contentObserver = new MutationObserver(() => {
      if (root.querySelector('#g2-screen .g2-board-area #g2-board')) {
        scheduleFit();
        contentObserver.disconnect();
      }
    });
    contentObserver.observe(root, { childList:true, subtree:true });

    window.addEventListener('resize', scheduleFit, { passive:true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', scheduleFit, { passive:true });
    document.addEventListener('galrush:v2-ready', scheduleFit);
    scheduleFit();

    window.GALRUSH_DUEL_LAYOUT = Object.freeze({ version:'1.0.0', fit:scheduleFit });
    return true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attach, { once:true });
  } else {
    attach();
  }
  document.addEventListener('galrush:v2-ready', attach);
  let attempts = 0;
  const retry = setInterval(() => {
    attempts += 1;
    if (attach() || attempts >= 40) clearInterval(retry);
  }, 250);
})();
