(() => {
  'use strict';
  const current = document.currentScript;
  const assetBase = current?.src || location.href;
  async function boot() {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('Для запуска GAL RUSH требуется современный браузер.');
    }
    const url = new URL('./gal-rush-2.6.0-loader.gz.b64', assetBase);
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error('Не удалось загрузить обновлённый игровой модуль.');
    const encoded = (await response.text()).trim();
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const source = await new Response(stream).text();
    const blobUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    const script = document.createElement('script');
    script.dataset.assetBase = assetBase;
    script.src = blobUrl;
    script.onload = () => URL.revokeObjectURL(blobUrl);
    script.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      console.error('GAL RUSH V2.6.0: не удалось запустить игровой модуль.');
    };
    document.head.appendChild(script);
  }
  boot().catch(error => {
    console.error('GAL RUSH V2.6.0 startup error:', error);
    document.dispatchEvent(new CustomEvent('galrushv2error', { detail: String(error?.message || error) }));
  });
})();