import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const web = read('public/gal-rush-web-experience.js');
const accounts = read('public/gal-rush-competitive-3.2.0.js');
const adapter = read('public/gal-rush-yandex-sdk.js');
const season = read('public/gal-rush-season-pass-3.1.0.js');

assert.match(web, /data-open-store/, 'The active GAL RUSH home screen must expose the Yandex store.');
assert.match(web, /storeTrigger && window\.GALRUSH_PLATFORM\?\.target==='yandex-games'/,
  'The store entry must be shown only in the Yandex Games build.');
assert.match(web, /storeProductMarkup\('no_ads'/, 'The store must render the no_ads product.');
assert.match(web, /storeProductMarkup\('season_pass'/, 'The store must render the season_pass product.');
assert.match(web, /api\?\.getProduct\?\.\(key\)/, 'Product prices/details must come from the Yandex catalog.');
assert.match(web, /api\.purchase\(key\)/, 'Purchases must use the Yandex purchase adapter.');
assert.match(web, /window\.GALRUSH_COMPETITIVE\.open\('payments'\)/,
  'The store must link to the existing GAL RUSH account sign-in UI.');
assert.match(web, /galrush:platform-ready/);
assert.match(web, /galrush:entitlements-updated/);
assert.match(web, /data-store-buy/);
assert.match(web, /data-store-rewarded/);
assert.match(web, /showRewardedAd\(/, 'The store must use the Yandex rewarded-video API.');
assert.match(web, /GALRUSH_EXTENSION_API\?\.grantCoins\?\.\(30\)/,
  'The 30 GC reward must use the persistent wallet only from the rewarded callback.');
assert.match(web, /Стартовая реклама Яндекса, баннеры и добровольное видео остаются/,
  'No Ads must explain which platform ads remain enabled.');

assert.match(accounts, /z-index:2147483645/,
  'The account modal must render above the modern web experience layer.');
assert.match(accounts, /Покупки в этой версии оформляются через Яндекс Игры/,
  'The Yandex account panel must explain the platform purchase flow.');
assert.match(season, /document\.querySelector\('#galRushWebApp'\)/,
  'Season pass must mount on the active game interface, not the hidden legacy menu.');
assert.match(season, /\.gw-home-actions/,
  'The season pass entry must be inserted into the current home screen.');
assert.match(adapter, /new Set\(\['no_ads', 'season_pass'\]\)/);
assert.match(adapter, /getPayments\(\{ signed: true \}\)/,
  'Yandex purchases must continue to use signed server-verifiable receipts.');

console.log('GAL RUSH Yandex store UI, account handoff and signed purchase integration checks passed.');
