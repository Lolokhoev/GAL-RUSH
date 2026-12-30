import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const adapterSource = readFileSync(new URL('../public/gal-rush-yandex-sdk.js', import.meta.url), 'utf8');

function createHarness() {
  let loadingReady = 0;
  let fullscreenCallbacks = null;
  let rewardedCallbacks = null;
  let consumedPurchases = 0;
  const events = [];
  const purchases = [];
  const catalog = [
    { id: 'no_ads', title: 'Без рекламы', price: '99 RUB', getPriceCurrencyImage: () => 'https://yastatic.net/currency.svg' },
    { id: 'season_pass', title: 'Премиум-пропуск', price: '149 RUB', getPriceCurrencyImage: () => 'https://yastatic.net/currency.svg' }
  ];
  const payments = {
    async getCatalog() { return catalog; },
    async getPurchases() { return purchases.slice(); },
    async purchase({ id }) {
      const item = { productID: id, purchaseToken: 'token-' + id };
      purchases.push(item);
      return item;
    },
    async consumePurchase() { consumedPurchases++; }
  };
  const ysdk = {
    adv: {
      showFullscreenAdv({ callbacks }) { fullscreenCallbacks = callbacks; },
      showRewardedVideo({ callbacks }) { rewardedCallbacks = callbacks; }
    },
    async getPayments() { return payments; },
    features: {
      LoadingAPI: { ready() { loadingReady++; } },
      GameplayAPI: { start() {}, stop() {} }
    },
    on() {}
  };
  const window = {
    YaGames: { async init(options) { assert.equal(options.signed, false); return ysdk; } },
    GALRUSH_PURCHASES: { signIn() { return 'existing-account-helper'; } },
    GALRUSH_EXTENSION_API: { pauseGame() {}, resumeGame() {}, setAdMuted() {} },
    GALRUSH_V2_API: { pause() {}, resume() {}, setAdMuted() {} },
    setTimeout,
    clearTimeout
  };
  const document = {
    readyState: 'complete',
    documentElement: { setAttribute() {} },
    dispatchEvent(event) { events.push(event); },
    addEventListener() {}
  };
  class FakeCustomEvent {
    constructor(type, options = {}) { this.type = type; this.detail = options.detail; }
  }
  const sandbox = { window, document, console, CustomEvent: FakeCustomEvent, setTimeout, clearTimeout, Promise, Number, String, Set };
  runInNewContext(adapterSource, sandbox);
  return {
    window, events, catalog,
    get loadingReady() { return loadingReady; },
    get fullscreenCallbacks() { return fullscreenCallbacks; },
    get rewardedCallbacks() { return rewardedCallbacks; },
    get consumedPurchases() { return consumedPurchases; }
  };
}

async function waitForReady(harness) {
  for (let i = 0; i < 30 && (!harness.window.GALRUSH_PLATFORM.ready || !harness.window.GALRUSH_PLATFORM.paymentsReady); i++) {
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  assert.equal(harness.window.GALRUSH_PLATFORM.ready, true, 'Yandex adapter should initialize');
  assert.equal(harness.window.GALRUSH_PLATFORM.paymentsReady, true, 'Yandex payment catalog should initialize');
}

test('Yandex adapter uses platform ads, restores permanent products and preserves account helpers', async () => {
  const harness = createHarness();
  await waitForReady(harness);

  const { window } = harness;
  assert.equal(window.GALRUSH_PLATFORM.isYandexGames, true);
  assert.equal(harness.loadingReady, 1, 'LoadingAPI.ready should be called');
  assert.equal(window.GALRUSH_ADS.provider, 'yandex-games');
  assert.equal(window.GALRUSH_ADS.ready, true);
  assert.equal(window.GALRUSH_PURCHASES.signIn(), 'existing-account-helper');
  assert.equal(window.GALRUSH_PURCHASES.isAvailable('no_ads'), true);
  assert.equal(window.GALRUSH_PURCHASES.getProduct('season_pass').price, '149 RUB');

  const fullscreen = window.GALRUSH_ADS.showAdBreak();
  assert.equal(typeof harness.fullscreenCallbacks.onOpen, 'function');
  harness.fullscreenCallbacks.onOpen();
  harness.fullscreenCallbacks.onClose(true);
  assert.equal(await fullscreen, true);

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
  assert.equal(window.GALRUSH_PURCHASES.has('no_ads'), true);
  assert.equal(window.GALRUSH_ADS.enabled, false, 'permanent No Ads entitlement disables fullscreen ads');
  assert.equal(window.GALRUSH_ADS.showAdBreak(), false, 'No Ads blocks interstitial ads');
  assert.equal(harness.consumedPurchases, 0, 'permanent purchases must not be consumed');
});

test('Yandex build has its own SDK entry and excludes third-party ad adapters from the archive', () => {
  const dist = new URL('../dist/', import.meta.url);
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
