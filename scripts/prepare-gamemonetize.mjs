import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const target = fileURLToPath(new URL('../dist-gamemonetize/', import.meta.url));
if (!existsSync(new URL('../dist/index.html', import.meta.url))) {
  throw new Error('Run the web build before preparing the GameMonetize package.');
}
rmSync(target, { recursive: true, force: true });
cpSync(dist, target, { recursive: true });

const indexPath = fileURLToPath(new URL('../dist-gamemonetize/index.html', import.meta.url));
let html = readFileSync(indexPath, 'utf8');
if (!html.includes('gal-rush-home-3.0.2.js') || !html.includes('gal-rush-season-pass-3.1.0.js') || !html.includes('gal-rush-competitive-3.2.0.js') || !html.includes('gal-rush-social-3.3.0.js') || !html.includes('gal-rush-overlays-3.4.0.js') || !html.includes('gal-rush-ui-3.5.0.js') || !html.includes('gal-rush-global-3.6.0.js') || !html.includes('gal-rush-web-experience.js') || !html.includes('gal-rush-backend-config.js')) throw new Error('The GameMonetize package is missing a required web runtime module.');
if (html.includes('gal-rush-main-menu.js')) throw new Error('The obsolete dark menu is still referenced by index.html.');
if (!html.includes('GAL RUSH — Tactical Strategy · v3.9.0')) throw new Error('The GameMonetize package is missing the 3.9.0 release title.');

const serviceWorkerRegistration = "if('serviceWorker' in navigator && location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}";
if (!html.includes(serviceWorkerRegistration)) throw new Error('Expected Service Worker registration hook was not found in the GameMonetize HTML.');
html = html.replace(serviceWorkerRegistration, '');

const cleanup = `<script id="galrush-gamemonetize-cache-reset">
(() => {
  const clearLegacyCaches = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map(registration => registration.unregister()));
      }
      if ('caches' in window) {
        const names = await caches.keys();
        await Promise.all(names.filter(name => name.startsWith('gal-rush-')).map(name => caches.delete(name)));
      }
    } catch (error) {
      console.warn('GAL RUSH GameMonetize cache cleanup skipped:', error);
    }
  };
  window.addEventListener('load', () => setTimeout(clearLegacyCaches, 1200), { once: true });
})();
</script>`;
if (html.includes('galrush-gamemonetize-cache-reset')) throw new Error('GameMonetize cache cleanup was already injected.');
if (!html.includes('</body>')) throw new Error('The built index.html has no closing body tag.');
html = html.replace('</body>', cleanup + '\n</body>');
writeFileSync(indexPath, html, 'utf8');
rmSync(fileURLToPath(new URL('../dist-gamemonetize/sw.js', import.meta.url)), { force: true });
console.log('Prepared GameMonetize package: GAL RUSH 3.9.0 standalone web game, sequential mode setup, bot difficulty, obstacle rules, four themes, sound and animation settings, no service-worker cache.');
