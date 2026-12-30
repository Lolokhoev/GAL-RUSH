import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

const restoreSource = readFileSync(new URL('./restore-index.mjs', import.meta.url), 'utf8');

test('GAL RUSH rewarded ads use the real persistent wallet credit method', () => {
  const grantStart = restoreSource.indexOf('grantCoins(amount)');
  assert.ok(grantStart >= 0, 'restored GAL RUSH wallet bridge must expose grantCoins(amount)');
  const grantEnd = restoreSource.indexOf('\n  }\n};', grantStart);
  const grantBody = restoreSource.slice(grantStart, grantEnd >= 0 ? grantEnd : grantStart + 1800);
  assert.match(grantBody, /wallet\.coins\s*=\s*Math\.max\(0,Number\(wallet\.coins\)\s*\|\|\s*0\)\s*\+\s*value/);
  assert.match(grantBody, /saveWallet\(\)/);
  assert.match(grantBody, /renderEconomy\(\)/);
  assert.match(readFileSync(new URL('../public/gal-rush-expansion.js', import.meta.url), 'utf8'),
    /onReward:\(\)=>\{granted=!!window\.GALRUSH_EXTENSION_API\?\.grantCoins\?\.\(30\)\}/);
});

test('Yandex upload HTML contains the wallet API and removes the GameMonetize adapter', () => {
  const htmlPath = new URL('../dist/index.html', import.meta.url);
  if (!existsSync(htmlPath)) return;
  const html = readFileSync(htmlPath, 'utf8');
  assert.match(html, /grantCoins\(amount\)/);
  assert.match(html, /wallet\.coins\s*=\s*Math\.max/);
  assert.match(html, /renderEconomy\(\)/);
  assert.doesNotMatch(html, /gamemonetize\.com|window\.SDK_OPTIONS|gal-rush-ads\.js|gal-rush-ads-config\.js/i);
});
