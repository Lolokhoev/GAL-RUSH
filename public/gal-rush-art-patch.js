(() => {
  'use strict';
  const fallback = new MutationObserver(() => {
    const board = document.querySelector('#grV2 .g2-hero .g2-mini-board:not([data-art-fallback])');
    if (!board) return;
    const original = board.cloneNode(true);
    original.dataset.artFallback = '1';
    const image = document.createElement('img');
    image.className = 'g2-board-art';
    image.alt = 'Игровая доска GAL RUSH 9 на 9';
    image.width = 512;
    image.height = 512;
    image.loading = 'eager';
    image.decoding = 'async';
    image.src = new URL('./gal-rush-board.webp', document.currentScript?.src || location.href).href;
    image.addEventListener('error', () => image.replaceWith(original), { once: true });
    board.replaceWith(image);
  });
  const style = document.createElement('style');
  style.id = 'gr-v2-board-art-style';
  style.textContent = '#grV2 .g2-board-art{display:block;width:min(100%,330px);height:auto;aspect-ratio:1/1;object-fit:cover;margin:14px auto 0;border-radius:17px;border:1px solid var(--g2-line);box-shadow:0 12px 26px #183b5a18}';
  document.head.appendChild(style);
  fallback.observe(document.documentElement, { childList: true, subtree: true });
})();
