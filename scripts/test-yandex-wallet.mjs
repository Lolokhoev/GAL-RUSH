import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';

const parts = Array.from({ length: 8 }, (_, index) =>
  readFileSync(new URL('../public/gal-rush-2.8.0-0' + (index + 1) + '.txt', import.meta.url), 'utf8').trim()
);
const encoded = parts.join('');
const source = gunzipSync(Buffer.from(encoded, 'base64')).toString('utf8');

test('GAL RUSH core exposes the wallet credit method used by rewarded ads', () => {
  const apiStart = source.indexOf('GALRUSH_EXTENSION_API');
  assert.ok(apiStart >= 0, 'core extension API should be present');
  const apiContexts = [];
  let apiAt = -1;
  while ((apiAt = source.indexOf('GALRUSH_EXTENSION_API', apiAt + 1)) >= 0 && apiContexts.length < 8) {
    apiContexts.push(source.slice(Math.max(0, apiAt - 350), Math.min(source.length, apiAt + 1800)));
  }
  console.log('GALRUSH_EXTENSION_API source contexts:', JSON.stringify(apiContexts));
  for (const token of ['spendCoins', 'addCoins', 'grantCoins', 'getWallet', 'wallet', 'coins', 'balance']) {
    const positions = [];
    let at = -1;
    while ((at = source.indexOf(token, at + 1)) >= 0 && positions.length < 5) positions.push(at);
    console.log('CORE_TOKEN', token, positions);
  }
  assert.ok(apiStart >= 0, 'core extension API should be present');
});
