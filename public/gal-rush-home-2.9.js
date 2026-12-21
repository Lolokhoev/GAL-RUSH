(() => {
  'use strict';
  const loader = document.currentScript;
  const assetBase = loader?.src || location.href;
  const expectedLength = 8176;
  const expectedChecksum = 1126643865;
  async function boot() {
    if (typeof DecompressionStream !== 'function') throw new Error('Для обновлённого меню GAL RUSH нужен современный браузер.');
    const response = await fetch(new URL('./gal-rush-home-2.9.txt', assetBase), { cache: 'no-cache' });
    if (!response.ok) throw new Error('Не удалось загрузить меню GAL RUSH 2.9.0.');
    const encoded = (await response.text()).trim();
    if (encoded.length !== expectedLength) throw new Error('Неполный модуль меню GAL RUSH 2.9.0.');
    let checksum = 2166136261;
    for (let i = 0; i < encoded.length; i++) checksum = Math.imul(checksum ^ encoded.charCodeAt(i), 16777619) >>> 0;
    if (checksum !== expectedChecksum) throw new Error('Проверка целостности меню GAL RUSH 2.9.0 не пройдена.');
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const source = await new Response(stream).text();
    if (!source.includes("root.dataset.version = '2.9.0'")) throw new Error('Загружена неподходящая версия меню.');
    const objectUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    const script = document.createElement('script');
    script.src = objectUrl;
    script.onload = () => URL.revokeObjectURL(objectUrl);
    script.onerror = () => { URL.revokeObjectURL(objectUrl); console.error('GAL RUSH 2.9.0: не удалось запустить обновлённое меню.'); };
    document.head.appendChild(script);
  }
  boot().catch(error => { console.error('GAL RUSH 2.9.0 menu startup error:', error); window.GALRUSH_HOME_PATCH_ERROR = String(error?.message || error); });
})();