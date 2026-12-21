import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { Script } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8').trim();
const names = Array.from({ length: 8 }, (_, i) =>
  'public/gal-rush-2.7.0-' + String(i + 1).padStart(2, '0') + '.txt'
);
const encoded = names.map(read).join('');
if (encoded.length !== 38292) {
  throw new Error('GAL RUSH V2.7.0 runtime bundle is incomplete: ' + encoded.length);
}
let checksum = 2166136261;
for (let i = 0; i < encoded.length; i++) checksum = Math.imul(checksum ^ encoded.charCodeAt(i), 16777619) >>> 0;
if (checksum !== 4134412815) {
  throw new Error('GAL RUSH V2.7.0 runtime bundle integrity hash mismatch.');
}
const runtime = gunzipSync(Buffer.from(encoded, 'base64')).toString('utf8');
if (!runtime.includes("window.GALRUSH_RELEASE={version:'2.7.0'")) {
  throw new Error('The reconstructed game runtime is not V2.7.0.');
}
new Script(runtime, { filename: 'gal-rush-v2.7.0-runtime.js' });
for (const marker of [
  'function renderQuests()',
  'function renderInventory()',
  'function renderShop()',
  'function claimDailyBonus()',
  'id="g2-match-elapsed"',
  'id="g2-player-clock-0"',
  'id="g2-player-clock-1"',
  'pausedAt:null,totalPausedMs:0',
  'function pauseMatchClock()',
  'data-react="',
  'local-reactions',
  'infiniteWallsMode'
]) {
  if (!runtime.includes(marker)) throw new Error('Missing V2.7.0 runtime feature: ' + marker);
}
const bootstrap = read('public/gal-rush-2.js');
new Script(bootstrap, { filename: 'gal-rush-2.js' });
for (const marker of ['gal-rush-2.7.0-01.txt', 'gal-rush-2.7.0-08.txt', '38292', '4134412815', 'DecompressionStream', "version:'2.7.0'"]) {
  if (!bootstrap.includes(marker)) throw new Error('V2.7.0 loader is missing: ' + marker);
}
const serviceWorker = read('public/sw.js');
if (!serviceWorker.includes("const CACHE = 'gal-rush-v2.7.0'")) {
  throw new Error('V2.7.0 service-worker cache was not advanced.');
}
for (const name of names) {
  if (!serviceWorker.includes("./" + name.replace(/^public\//, ''))) {
    throw new Error('Service worker does not precache ' + name);
  }
}
const originalChunks = Array.from({ length: 10 }, (_, i) =>
  read('public/gal-rush-2-data-' + String(i + 1).padStart(2, '0') + '.txt')
).join('');
if (originalChunks.length !== 20496 || !originalChunks.endsWith('=')) {
  throw new Error('Original game source chunks failed integrity check.');
}
const adsConfig = read('public/gal-rush-ads-config.js');
if (!adsConfig.includes('b6yxm69vp3lwf4nqp81zoa7dhi0mtyyw')) {
  throw new Error('The existing GameMonetize Game ID changed unexpectedly.');
}
console.log('GAL RUSH V2.7.0 runtime, 8-part integrity hash, timers, progression, local reactions, loader, cache and Game ID validated.');
