import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const adapterSource = readFileSync(new URL('../public/gal-rush-yandex-sdk.js', import.meta.url), 'utf8');
const webExperienceSource = readFileSync(new URL('../public/gal-rush-web-experience.js', import.meta.url), 'utf8');
const competitiveSource = readFileSync(new URL('../public/gal-rush-competitive-3.2.0.js', import.meta.url), 'utf8');

function createHarness() {
  let loadingReady = 0;
  let fullscreenCallbacks = null;
  let rewardedCallbacks = null;
  let paymentsOptions = null;
  let consumedPurchases = 0;
  let refreshCount = 0;
  const events = [];
  const listeners = new Map();
  const backendEntitlements = { no_ads: false, season_pass: false };
  const fetchCalls = [];
  const catalog = [
    { id: 'no_ads', title: 'Без рекламы', price: '99 RUB', getPriceCurrencyImage: () => 'https://yastatic.net/currency.svg' },
    { id: 'season_pass', title: 'Премиум-пропуск', price: '149 RUB', getPriceCurrencyImage: () => 'https://yastatic.net/currency.svg' }
  ];
  const payments = {
    async getCatalog() { return catalog; },
    async getPurchases() { return { signature: 'restore-signed-payload' }; },
    async purchase({ id }) { return { signature: 'purchase-' + id + '-signed-payload' }; },
    async consumePurchase() { consumedPurchases++; }
  };
  const ysdk = {
    adv: {
      showFullscreenAdv({ callbacks }) { fullscreenCallbacks = callbacks; },
      showRewardedVideo({ callbacks }) { rewardedCallbacks = callbacks; }
    },
    async getPayments(options) {
      paymentsOptions = options;
      return payments;
    },
    features: {
      LoadingAPI: { ready() { loadingReady++; } },
      GameplayAPI: { start() {}, stop() {} }
    },
    on() {}
  };
  const basePurchaseApi = {
    signIn() { return 'existing-account-helper'; },
    signUp() { return 'existing-signup-helper'; },
    getSession() { return { access_token: 'test-user-jwt', user: { id: 'test-user' } }; },
    getEntitlements() { return { ...backendEntitlements }; },
    async refresh() { refreshCount++; return { ...backendEntitlements }; }
  };
  const window = {
    YaGames: { async init(options) { assert.equal(options, undefined, 'Yandex init should use SDK defaults'); return ysdk; } },
    GALRUSH_PURCHASES: basePurchaseApi,
    GALRUSH_BACKEND_CONFIG: {
      url: 'https://gal-rush-test.supabase.co',
      publishableKey: 'sb_publishable_test'
    },
    GALRUSH_EXTENSION_API: { pauseGame() {}, resumeGame() {}, setAdMuted() {} },
    GALRUSH_V2_API: { pause() {}, resume() {}, setAdMuted() {} },
    setTimeout,
    clearTimeout
  };
  const document = {
    readyState: 'complete',
    documentElement: { setAttribute() {} },
    dispatchEvent(event) {
      events.push(event);
      for (const listener of listeners.get(event.type) || []) listener(event);
    },
    addEventListener(type, listener) {
      const current = listeners.get(type) || [];
      current.push(listener);
      listeners.set(type, current);
    }
  };
  class FakeCustomEvent {
    constructor(type, options = {}) { this.type = type; this.detail = options.detail; }
  }
  const fetch = async (url, options = {}) => {
    fetchCalls.push({ url, options });
    const parsed = JSON.parse(options.body || '{}');
    if (parsed.signature?.startsWith('purchase-no_ads')) backendEntitlements.no_ads = true;
    if (parsed.signature?.startsWith('purchase-season_pass')) backendEntitlements.season_pass = true;
    return {
      ok: true,
      status: 200,
      async json() { return { ok: true, applied: [], alreadyOwned: [], ignored: [] }; }
    };
  };
  const sandbox = { window, document, console, CustomEvent: FakeCustomEvent, setTimeout, clearTimeout, Promise, Number, String, Set, fetch };
  runInNewContext(adapterSource, sandbox);
  return {
    window, events, catalog, fetchCalls,
    get loadingReady() { return loadingReady; },
    get fullscreenCallbacks() { return fullscreenCallbacks; },
    get rewardedCallbacks() { return rewardedCallbacks; },
    get paymentsOptions() { return paymentsOptions; },
    get consumedPurchases() { return consumedPurchases; },
    get refreshCount() { return refreshCount; }
  };
}

async function waitForReady(harness) {
  for (let i = 0; i < 50 && (!harness.window.GALRUSH_PLATFORM.ready || !harness.window.GALRUSH_PLATFORM.paymentsReady); i++) {
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  assert.equal(harness.window.GALRUSH_PLATFORM.ready, true, 'Yandex adapter should initialize');
  assert.equal(harness.window.GALRUSH_PLATFORM.paymentsReady, true, 'Yandex payment catalog should initialize');
}

test('Yandex adapter uses signed server validation, platform ads and permanent purchase entitlements', async () => {
  const harness = createHarness();
  await waitForReady(harness);

  const { window } = harness;
  assert.equal(window.GALRUSH_PLATFORM.isYandexGames, true);
  assert.equal(harness.loadingReady, 1, 'LoadingAPI.ready should be called');
  assert.equal(window.GALRUSH_ADS.provider, 'yandex-games');
  assert.equal(window.GALRUSH_ADS.ready, true);
  assert.equal(harness.paymentsOptions?.signed, true, 'payments must return server-verifiable signatures');
  assert.equal(window.GALRUSH_PURCHASES.signIn(), 'existing-account-helper');
  assert.equal(window.GALRUSH_PURCHASES.isAuthenticated(), true);
  assert.equal(window.GALRUSH_PURCHASES.isAvailable('no_ads'), true);
  assert.equal(window.GALRUSH_PURCHASES.getProduct('season_pass').price, '149 RUB');
  assert.ok(harness.fetchCalls.some(call => call.url.endsWith('/functions/v1/galrush-yandex-purchase')), 'signed restore payload should be sent to Supabase');

  const fullscreen = window.GALRUSH_ADS.showAdBreak();
  assert.equal(typeof harness.fullscreenCallbacks.onOpen, 'function');
  harness.fullscreenCallbacks.onOpen();
  harness.fullscreenCallbacks.onClose(true);
  assert.equal(await fullscreen, true);
  assert.equal(window.GALRUSH_ADS.showAdBreak(), false, 'a second interstitial inside the 90-second cooldown must be suppressed');

  let rewardWasGrantedInCallback = false;
  const rewarded = window.GALRUSH_ADS.showRewardedAd({
    placement: 'club-store',
    rewardAmount: 30,
    onReward() { rewardWasGrantedInCallback = true; }
  });
  harness.rewardedCallbacks.onOpen();
  harness.rewardedCallbacks.onRewarded();
  harness.rewardedCallbacks.onClose(true);
  const rewardedResult = await rewarded;
  assert.equal(rewardedResult.earned, true);
  assert.equal(rewardWasGrantedInCallback, true, 'reward callback must run only from onRewarded');

  const purchaseResult = await window.GALRUSH_PURCHASES.purchase('no_ads');
  assert.equal(purchaseResult.ok, true);
  assert.equal(window.GALRUSH_PURCHASES.has('no_ads'), true, 'No Ads must be set from server entitlement, not SDK client data');
  assert.equal(window.GALRUSH_ADS.enabled, false, 'permanent No Ads entitlement disables fullscreen ads');
  assert.equal(window.GALRUSH_ADS.showAdBreak(), false, 'No Ads blocks interstitial ads');
  assert.equal(harness.consumedPurchases, 0, 'permanent purchases must not be consumed');

  const verificationCall = harness.fetchCalls.find(call => call.options.body.includes('purchase-no_ads'));
  assert.ok(verificationCall, 'purchase signature must be sent to backend');
  assert.equal(verificationCall.options.headers.Authorization, 'Bearer test-user-jwt');
  assert.equal(verificationCall.options.headers.apikey, 'sb_publishable_test');
  assert.ok(harness.refreshCount >= 2, 'server entitlements should be refreshed after signed restore and purchase');
});

test('Yandex fullscreen ads are triggered only when the player starts a rematch', () => {
  assert.match(webExperienceSource, /if\(window\.GALRUSH_PLATFORM\?\.isYandexGames&&ads\?\.enabled&&typeof ads\.showAdBreak==='function'\)/);
  assert.match(webExperienceSource, /await ads\.showAdBreak\(\)/);
  assert.match(competitiveSource, /window\.GALRUSH_PLATFORM\?\.isYandexGames[\s\S]{0,100}platformAdsReady/);
  assert.match(adapterSource, /FULLSCREEN_MIN_INTERVAL_MS = 90_000/);
});

test('Yandex build has its own SDK entry and excludes third-party ad adapters from the archive', () => {
  const htmlPath = new URL('../dist/index.html', import.meta.url);
  if (!existsSync(htmlPath)) return;
  const html = readFileSync(htmlPath, 'utf8');
  assert.match(html, /<script src=["']\/sdk\.js["'] defer><\/script>/);
  assert.match(html, /gal-rush-yandex-sdk\.js/);
  assert.doesNotMatch(html, /gal-rush-ads\.js|gal-rush-ads-config\.js|gamemonetize\.com/i);
  assert.ok(existsSync(new URL('../dist/gal-rush-yandex-sdk.js', import.meta.url)));
  assert.equal(existsSync(new URL('../dist/gal-rush-ads.js', import.meta.url)), false);
  assert.equal(existsSync(new URL('../dist/gal-rush-ads-config.js', import.meta.url)), false);
});
