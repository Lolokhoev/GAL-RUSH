const CACHE = 'gal-rush-v1.3.1';
const FILES = ['./','./index.html','./manifest.webmanifest','./privacy-policy.html','./icons/icon.svg','./gal-rush-expansion.js','./gal-rush-main-menu.js','./gal-rush-stage2.js','./gal-rush-ads-config.js','./gal-rush-ads.js','./gal-rush-next-stage.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('gal-rush-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./index.html')));
  else e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
