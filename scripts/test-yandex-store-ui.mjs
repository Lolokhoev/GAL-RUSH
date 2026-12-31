import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const web = read('public/gal-rush-web-experience.js');
const accounts = read('public/gal-rush-competitive-3.2.0.js');
const adapter = read('public/gal-rush-yandex-sdk.js');
const season = read('public/gal-rush-season-pass-3.1.0.js');
const social = read('public/gal-rush-social-3.3.0.js');

assert.match(web, /data-open-store/, 'The active GAL RUSH home screen must expose the Yandex store.');
assert.match(web, /storeTrigger && window\.GALRUSH_PLATFORM\?\.target==='yandex-games'/,
  'The store entry must be shown only in the Yandex Games build.');
assert.match(web, /storeProductMarkup\('no_ads'/, 'The store must render the no_ads product.');
assert.match(web, /storeProductMarkup\('season_pass'/, 'The store must render the season_pass product.');
assert.match(web, /api\?\.getProduct\?\.\(key\)/, 'Product prices/details must come from the Yandex catalog.');
assert.match(web, /api\.purchase\(key\)/, 'Purchases must use the Yandex purchase adapter.');
assert.match(web, /function openAccount\(/, 'The active game must provide its own account modal.');
assert.match(web, /data-account-submit/, 'The account modal must offer a working submit action.');
assert.match(web, /data-account-retry/, 'The account modal must allow retrying a failed backend connection.');
assert.match(web, /function openOnlineLobby\(/, 'The active game must provide an online room lobby.');
assert.match(web, /data-online-create/);
assert.match(web, /data-online-join/);
assert.match(web, /data-start-local/, 'The home screen must expose a local two-player mode.');
assert.match(web, /function applyOnlineRoom\(/, 'The modern board must restore an online match from server state.');
assert.match(web, /window\.GALRUSH_SOCIAL\?\.onLocalAction/, 'Online moves must be sent to the server.');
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
assert.match(social, /async function authenticateCredentials/, 'The Social module must expose a reusable sign-in/sign-up flow.');
assert.match(social, /sb\.auth\.signUp\(\{email,password\}\)/, 'Registration must call Supabase Auth.');
assert.match(social, /sb\.auth\.signInWithPassword\(\{email,password\}\)/, 'Login must call Supabase Auth.');
assert.match(social, /resendSignupConfirmation/, 'Email confirmation must be resendable.');
assert.match(social, /requestPasswordReset/, 'A player must be able to request a password reset email.');
assert.match(web, /data-account-forgot/, 'The login screen must expose password recovery.');
assert.match(social, /getOnlineRoomSnapshot/, 'Online room state must be exposed to the modern UI.');
assert.match(accounts, /getPayments\(\{ signed: true \}\)|GALRUSH_PURCHASES/, 'The account and signed payment adapter must remain connected.');
assert.match(season, /document\.querySelector\('#galRushWebApp'\)/,
  'Season pass must mount on the active game interface, not the hidden legacy menu.');
assert.match(season, /\.gw-home-actions/,
  'The season pass entry must be inserted into the current home screen.');
assert.match(season, /data-gr31-track/, 'The reward track must be horizontally scrollable.');
assert.match(season, /data-gr31-track-next/);
assert.match(season, /scroll-snap-type:x mandatory/);
assert.match(season, /overflow-x:auto/);
assert.match(season, /openAccount\('season'\)/, 'Season pass purchases must route guests to account sign-in.');
assert.match(adapter, /new Set\(\['no_ads', 'season_pass'\]\)/);
assert.match(adapter, /getPayments\(\{ signed: true \}\)/,
  'Yandex purchases must continue to use signed server-verifiable receipts.');

console.log('GAL RUSH modern store, account registration, season carousel, local and online modes and signed purchase checks passed.');
