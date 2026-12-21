(() => {
  'use strict';
  const loaderScript = document.currentScript;
  const assetBase = loaderScript?.src || location.href;
  const parts = [
    'gal-rush-2.7.0-01.txt',
    'gal-rush-2.7.0-02.txt',
    'gal-rush-2.7.0-03.txt',
    'gal-rush-2.7.0-04.txt',
    'gal-rush-2.7.0-05.txt',
    'gal-rush-2.7.0-06.txt',
    'gal-rush-2.7.0-07.txt',
    'gal-rush-2.7.0-08.txt'
  ];
  async function boot() {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('Для запуска GAL RUSH требуется современный браузер.');
    }
    const encodedParts = await Promise.all(parts.map(async name => {
      const response = await fetch(new URL('./' + name, assetBase), { cache: 'no-cache' });
      if (!response.ok) throw new Error('Не удалось загрузить игровой модуль: ' + name);
      return (await response.text()).trim();
    }));
    const encoded = encodedParts.join('');
    if (encoded.length !== 38292) throw new Error('Проверка целостности GAL RUSH 2.7.0 не пройдена.');
    let checksum = 2166136261;
    for (let i = 0; i < encoded.length; i++) checksum = Math.imul(checksum ^ encoded.charCodeAt(i), 16777619) >>> 0;
    if (checksum !== 4134412815) throw new Error('Повреждены данные GAL RUSH 2.7.0. Обновите страницу.');
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const source = await new Response(stream).text();
    if (!source.includes("window.GALRUSH_RELEASE={version:'2.7.0'")) {
      throw new Error('Загружена неподходящая версия игрового модуля.');
    }
    const objectUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    const script = document.createElement('script');
    script.dataset.assetBase = assetBase;
    script.src = objectUrl;
    script.onload = () => URL.revokeObjectURL(objectUrl);
    script.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      console.error('GAL RUSH V2.7.0: не удалось запустить игровой модуль.');
    };
    document.head.appendChild(script);
  }
  boot().catch(error => {
    console.error('GAL RUSH V2.7.0 startup error:', error);
    document.dispatchEvent(new CustomEvent('galrushv2error', { detail: String(error?.message || error) }));
  });
})();