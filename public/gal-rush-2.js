(() => {
  'use strict';
  const loaderScript = document.currentScript;
  const baseUrl = loaderScript?.src || location.href;
  const parts = [
    'gal-rush-2-data-01.txt','gal-rush-2-data-02.txt','gal-rush-2-data-03.txt',
    'gal-rush-2-data-04.txt','gal-rush-2-data-05.txt','gal-rush-2-data-06.txt',
    'gal-rush-2-data-07.txt','gal-rush-2-data-08.txt','gal-rush-2-data-09.txt',
    'gal-rush-2-data-10.txt'
  ];
  async function loadGame() {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('Для запуска GAL RUSH 2.0 требуется современный браузер. Обнови Chrome.');
    }
    const chunks = await Promise.all(parts.map(async name => {
      const response = await fetch(new URL('./' + name, baseUrl), { cache: 'no-cache' });
      if (!response.ok) throw new Error('Не удалось загрузить игровой модуль: ' + name);
      return (await response.text()).trim();
    }));
    const encoded = chunks.join('');
    if (encoded.length !== 20496 || encoded.length % 4 !== 0) {
      throw new Error('Повреждён пакет GAL RUSH 2.0: неверная длина данных.');
    }
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const compressed = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const source = await new Response(compressed).text();
    const objectUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    const script = document.createElement('script');
    script.src = objectUrl;
    script.onload = () => URL.revokeObjectURL(objectUrl);
    script.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      console.error('GAL RUSH 2.0 не удалось запустить.');
    };
    document.head.appendChild(script);
  }
  loadGame().catch(error => {
    console.error('GAL RUSH 2.0 startup error:', error);
    document.dispatchEvent(new CustomEvent('galrushv2error', { detail: String(error?.message || error) }));
  });
})();