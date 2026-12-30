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
  const grantIndex = source.indexOf('grantCoins');
  assert.ok(grantIndex >= 0, 'core wallet should expose grantCoins for the 30-GC rewarded-ad callback');
  const context = source.slice(Math.max(0, grantIndex - 500), Math.min(source.length, grantIndex + 700));
  assert.match(context, /coins|wallet|balance/i, 'grantCoins must operate on the in-game wallet');
});
