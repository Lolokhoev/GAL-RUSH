import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve('dist');
const indexPath = resolve(dist, 'index.html');
if (!existsSync(indexPath)) throw new Error('Yandex Games build is missing: dist/index.html');

// Ensure the Yandex adapter is always included as a raw runtime asset.
const adapterSource = resolve('public/gal-rush-yandex-sdk.js');
const adapterOutput = resolve(dist, 'gal-rush-yandex-sdk.js');
if (!existsSync(adapterSource)) throw new Error('Yandex SDK adapter source is missing: public/gal-rush-yandex-sdk.js');
if (!existsSync(adapterOutput)) copyFileSync(adapterSource, adapterOutput);

let html = readFileSync(indexPath, 'utf8');
const forbiddenPatterns = [
  /gal-rush-ads\.js/i,
  /gal-rush-ads-config\.js/i,
  /api\.gamemonetize\.com/i,
  /navigator\.serviceWorker\.register/i
];
for (const pattern of forbiddenPatterns) {
  if (pattern.test(html)) throw new Error('Yandex Games HTML still contains a forbidden third-party/PWA reference: ' + pattern);
}
if (!/<script src=["']\/sdk\.js["'] defer><\/script>/.test(html)) {
  throw new Error('Yandex Games must load its platform SDK from the relative /sdk.js path.');
}
if (!/gal-rush-yandex-sdk\.js/.test(html)) throw new Error('Yandex Games adapter is not attached.');

if (/https?:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com)\/(?:npm\/)?@supabase\/supabase-js/i.test(html)) {
  throw new Error('Yandex Games account SDK must be bundled locally, not loaded from a runtime CDN.');
}
if (!/assets\/index-[^"']+\.js/i.test(html)) {
  throw new Error('Bundled app entry (including the Supabase account module) is missing from the Yandex Games package.');
}

for (const file of ['gal-rush-ads.js', 'gal-rush-ads-config.js', 'sw.js', 'manifest.webmanifest']) {
  const filePath = resolve(dist, file);
  if (existsSync(filePath)) rmSync(filePath);
}

// Do not register a service worker in the Yandex Games iframe package.
html = html.replace(/<link\b[^>]*rel=["']?manifest["']?[^>]*>/gi, '');
writeFileSync(indexPath, html, 'utf8');

for (const file of ['gal-rush-yandex-sdk.js', 'gal-rush-quoridor-core.js', 'gal-rush-2.js']) {
  if (!existsSync(resolve(dist, file))) throw new Error('Required game asset is missing from dist: ' + file);
}
console.log('Prepared GAL RUSH Yandex Games package: platform SDK only, no GameMonetize adapter or PWA service worker.');
