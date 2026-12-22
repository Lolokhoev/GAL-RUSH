import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist-gamemonetize/', import.meta.url));
const file = name => fileURLToPath(new URL('../dist-gamemonetize/'+name, import.meta.url));
const indexPath = file('index.html');
if (!existsSync(indexPath)) throw new Error('GameMonetize package has no root index.html.');
const html = readFileSync(indexPath,'utf8');
if (!html.includes('GAL RUSH — Tactical Strategy · v3.9.0')) throw new Error('GameMonetize index title is not 3.9.0.');
if (!html.includes('gal-rush-home-3.0.2.js') || !html.includes('gal-rush-season-pass-3.1.0.js') || !html.includes('gal-rush-competitive-3.2.0.js') || !html.includes('gal-rush-backend-config.js') || !html.includes('@supabase/supabase-js@2.120.1')) throw new Error('GameMonetize index does not load the 3.2.0 competition and backend modules.');
if (html.includes('gal-rush-main-menu.js') || html.includes('gal-rush-home-3.0.js"')) throw new Error('An obsolete menu module is still referenced.');
if (!html.includes('galrush-gamemonetize-cache-reset')) throw new Error('Service-worker cleanup is missing.');
if (html.includes('serviceWorker.register')) throw new Error('GameMonetize build must not register a Service Worker.');
if (existsSync(file('sw.js'))) throw new Error('GameMonetize package must not include a service worker.');
for (const required of ['gal-rush-home-3.0.2.js','gal-rush-season-pass-3.1.0.js','gal-rush-competitive-3.2.0.js','gal-rush-social-3.3.0.js','gal-rush-overlays-3.4.0.js','gal-rush-ui-3.5.0.js','gal-rush-global-3.6.0.js','gal-rush-web-experience.js','gal-rush-backend-config.js','privacy-policy.html','delete-account.html','gal-rush-quoridor-core.js','gal-rush-2.js','gal-rush-ads-config.js','gal-rush-ads.js','gal-rush-board.webp']) {
  if (!existsSync(file(required))) throw new Error('Missing GameMonetize asset: '+required);
}
const localRefs = [...html.matchAll(/(?:src|href)=["']\.\/([^"'#?]+)["']/g)].map(match=>match[1]);
for (const ref of localRefs) if (!existsSync(file(ref))) throw new Error('Broken local asset reference: '+ref);
const names = readdirSync(root);
if (!names.includes('index.html')) throw new Error('ZIP root must contain index.html.');
console.log('GameMonetize package passed: root index, 3.9.0 web experience, localization and social room modules and season pass, local assets, no legacy overlay and no service worker.');
