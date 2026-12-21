import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Script } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8').trim();
const encodedRuntime = read('public/gal-rush-2.6.0-loader.gz.b64');
if (!encodedRuntime || encodedRuntime.length !== 19536) {
  throw new Error('GAL RUSH V2.6.0 runtime bundle is incomplete.');
}
const runtime = gunzipSync(Buffer.from(encodedRuntime, 'base64')).toString('utf8');
new Script(runtime, { filename: 'gal-rush-2.6.0-runtime.js' });
for (const marker of [
  'neo-home-hero',
  'neo-shop-grid',
  'neo-profile-hero',
  'neo-difficulty-chip',
  'claimDailyBonus',
  'ДВИЖЕНИЕ ВНИЗ ↓',
  'ДВИЖЕНИЕ ВВЕРХ ↑',
  'GALRUSH_V2_API',
  'requestMatchAd',
  "case 'share':"
]) {
  if (!runtime.includes(marker)) throw new Error('Missing V2.6.0 runtime feature: ' + marker);
}
const bootstrap = read('public/gal-rush-2.js');
new Script(bootstrap, { filename: 'gal-rush-2.js' });
if (!bootstrap.includes('dataset.assetBase') || !bootstrap.includes('DecompressionStream')) {
  throw new Error('V2.6.0 runtime bootstrap is incomplete.');
}
const serviceWorker = read('public/sw.js');
if (!serviceWorker.includes("const CACHE = 'gal-rush-v2.6.0'") ||
    !serviceWorker.includes("'./gal-rush-2.6.0-loader.gz.b64'")) {
  throw new Error('V2.6.0 service-worker cache/version is not configured.');
}
const chunks = Array.from({ length: 10 }, (_, i) =>
  read('public/gal-rush-2-data-' + String(i + 1).padStart(2, '0') + '.txt')
).join('');
if (chunks.length !== 20496 || !chunks.endsWith('=')) {
  throw new Error('Original game source chunks failed integrity check.');
}
console.log('GAL RUSH V2.6.0 runtime, UI markers, bootstrap, source chunks and service-worker cache validated.');
