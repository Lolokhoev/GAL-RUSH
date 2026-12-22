const CACHE = 'gal-rush-v3.9.0';
const FILES = [
  './','./index.html','./manifest.webmanifest','./privacy-policy.html','./delete-account.html','./icons/icon.svg',
  './gal-rush-expansion.js','./gal-rush-stage2.js',
  './gal-rush-ads-config.js','./gal-rush-ads.js','./gal-rush-next-stage.js','./gal-rush-2.1-navigation.js',
  './gal-rush-mobile-2.3.js','./gal-rush-ai-2.4.js','./gal-rush-wallrush-ui-2.5.js',
  './gal-rush-quoridor-core.js','./gal-rush-2.js','./gal-rush-home-3.0.2.js','./gal-rush-season-pass-3.1.0.js',
  './gal-rush-backend-config.js','./gal-rush-competitive-3.2.0.js','./gal-rush-social-3.3.0.js','./gal-rush-overlays-3.4.0.js','./gal-rush-ui-3.5.0.js','./gal-rush-global-3.6.0.js',
  './gal-rush-web-experience.js',
  './gal-rush-2.8.0-01.txt','./gal-rush-2.8.0-02.txt','./gal-rush-2.8.0-03.txt','./gal-rush-2.8.0-04.txt',
  './gal-rush-2.8.0-05.txt','./gal-rush-2.8.0-06.txt','./gal-rush-2.8.0-07.txt','./gal-rush-2.8.0-08.txt',
  './gal-rush-art-patch.js','./gal-rush-board.webp',
  './gal-rush-2-data-01.txt','./gal-rush-2-data-02.txt','./gal-rush-2-data-03.txt',
  './gal-rush-2-data-04.txt','./gal-rush-2-data-05.txt','./gal-rush-2-data-06.txt',
  './gal-rush-2-data-07.txt','./gal-rush-2-data-08.txt','./gal-rush-2-data-09.txt',
  './gal-rush-2-data-10.txt'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('gal-rush-') && k !== CACHE).map(k => caches.delete(k))
  )));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./index.html')));
  else e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
