(() => {
  'use strict';
  if (!window.GALRUSH_OFFLINE_BUILD) return;

  const style = document.createElement('style');
  style.id = 'galrush-offline-style';
  style.textContent = [
    '#grV2 .gr29-tiles{grid-template-columns:1fr!important}',
    '#grV2 .gr29-tile[data-gr29-online],#grV2 [data-grs-shortcut],#grV2 [data-grs-open-friends],#grV2 [data-tab="friends"],#grV2 [data-gr29-online]{display:none!important}',
    '#grV2 .gr-offline-note{display:flex;align-items:center;gap:7px;margin:0 0 10px;padding:8px 10px;border:1px solid #dce8f8;border-radius:12px;background:#f0f6ff;color:#48698f;font-size:9px;font-weight:800}',
    '#grV2 .gr-offline-note i{width:7px;height:7px;flex:none;border-radius:50%;background:#20a66b}',
    '#grV2 .gr29-home{padding-top:2px!important}'
  ].join('\n');
  document.head.appendChild(style);

  const blockedSelectors = [
    '[data-gr29-online]', '[data-grs-shortcut]', '[data-grs-open-friends]',
    '[data-tab="friends"]', '[data-grs-login]', '[data-grs-signup]',
    '[data-grs-create-room]', '[data-grs-join-code]', '[data-grs-join-invite]'
  ].join(',');

  function patch() {
    const root = document.querySelector('#grV2');
    if (!root) return false;

    root.querySelectorAll(blockedSelectors).forEach(node => {
      if (node.matches('[data-tab="friends"]')) node.remove();
      else if (node.matches('[data-gr29-online]')) node.remove();
      else node.remove();
    });

    const screen = root.querySelector('#g2-screen');
    const home = screen?.querySelector('.gr29-home');
    if (home && !home.querySelector('.gr-offline-note')) {
      const note = document.createElement('div');
      note.className = 'gr-offline-note';
      note.innerHTML = '<i aria-hidden="true"></i><span>ОФЛАЙН-ВЕРСИЯ · ИГРАЙ БЕЗ РЕГИСТРАЦИИ И ИНТЕРНЕТА</span>';
      const greeting = home.querySelector('.gr29-greeting');
      if (greeting) greeting.after(note);
      else home.prepend(note);
    }
    return true;
  }

  function guard(event) {
    const blocked = event.target.closest(blockedSelectors);
    if (!blocked) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  document.addEventListener('click', guard, true);
  document.addEventListener('submit', event => {
    if (event.target.closest('#grsModal')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  const observer = new MutationObserver(patch);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', patch, { once: true });
  } else {
    patch();
  }

  window.GALRUSH_OFFLINE = Object.freeze({
    enabled: true,
    version: '3.7.0',
    features: ['ai-match', 'local-two-player', 'practice', 'local-profile', 'local-store', 'local-replay']
  });
  window.GALRUSH_RELEASE = Object.assign({}, window.GALRUSH_RELEASE || {}, {
    version: '3.7.0',
    edition: 'offline-russia',
    features: [...(window.GALRUSH_RELEASE?.features || []), 'offline-edition', 'no-account-required']
  });
})();
