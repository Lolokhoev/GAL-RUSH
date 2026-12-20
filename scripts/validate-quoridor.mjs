import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { Script } from 'node:vm';

const core = new URL('../public/gal-rush-quoridor-core.js', import.meta.url);
const loader = new URL('../public/gal-rush-2.js', import.meta.url);
const serviceWorker = new URL('../public/sw.js', import.meta.url);
const rules = new URL('./test-quoridor-core.mjs', import.meta.url);
const parts = Array.from({ length: 10 }, (_, i) =>
  new URL('../public/gal-rush-2-data-' + String(i + 1).padStart(2, '0') + '.txt', import.meta.url)
);

for (const path of [core, loader, serviceWorker, rules, ...parts]) {
  if (!existsSync(path)) throw new Error('Missing GAL RUSH 2.0 file: ' + path.pathname);
}
for (const path of [core, loader, serviceWorker]) {
  execFileSync(process.execPath, ['--check', path.pathname], { stdio: 'inherit' });
}
const encoded = parts.map(path => readFileSync(path, 'utf8').trim()).join('');
if (encoded.length !== 20496 || encoded.length % 4 !== 0) {
  throw new Error('GAL RUSH 2.0 runtime data is incomplete.');
}
const source = gunzipSync(Buffer.from(encoded, 'base64')).toString('utf8');
new Script(source, { filename: 'gal-rush-2-runtime.js' });
execFileSync(process.execPath, ['--test', rules.pathname], { stdio: 'inherit' });
const swText = readFileSync(serviceWorker, 'utf8');
if (!parts.every(path => swText.includes(path.pathname.split('/').pop()))) {
  throw new Error('Service worker does not precache every GAL RUSH 2.0 runtime part.');
}
console.log('GAL RUSH 2.0: runtime syntax, 10 runtime chunks, service-worker cache and Quoridor rules tests passed.');
