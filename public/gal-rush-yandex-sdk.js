(() => {
  'use strict';

  const PRODUCT_KEYS = new Set(['no_ads', 'season_pass']);
  const platform = {
    target: 'yandex-games',
    name: 'Yandex Games',
    isYandexGames: false,
    ready: false,
    adsReady: false,
    paymentsReady: false
  };

  let ysdk = null;
  let payments = null;
  let catalog = [];
  let entitlements = {};
  let gameplayPaused = false;
  let fullscreenInFlight = false;
  let lastFullscreenAt = 0;
  const FULLSCREEN_MIN_INTERVAL_MS = 90_000;
  let rewardedInFlight = false;

  window.GALRUSH_PLATFORM = platform;

  function dispatch(name, detail = {}) {
    try {
      document.dispatchEvent(new CustomEvent(name, { detail }));
    } catch (error) {
      console.warn('GAL RUSH platform event failed:', name, error);
    }
  }

  function pauseGameplay() {
    if (gameplayPaused) return;
    gameplayPaused = true;
    try { ysdk?.features?.GameplayAPI?.stop?.(); } catch {}
    try { window.GALRUSH_V2_API?.pause?.(); } catch {}
    try { window.GALRUSH_EXTENSION_API?.pauseGame?.(); } catch {}
    try { window.GALRUSH_V2_API?.setAdMuted?.(true); } catch {}
    try { window.GALRUSH_EXTENSION_API?.setAdMuted?.(true); } catch {}
  }

  function resumeGameplay() {
    if (!gameplayPaused) return;
    gameplayPaused = false;
    try { window.GALRUSH_EXTENSION_API?.setAdMuted?.(false); } catch {}
    try { window.GALRUSH_V2_API?.setAdMuted?.(false); } catch {}
    try { window.GALRUSH_EXTENSION_API?.resumeGame?.(); } catch {}
    try { window.GALRUSH_V2_API?.resume?.(); } catch {}
    try { ysdk?.features?.GameplayAPI?.start?.(); } catch {}
  }

  function applyNoAds({ notify = true } = {}) {
    const ownsNoAds = !!entitlements.no_ads;
    if (window.GALRUSH_ADS) {
      window.GALRUSH_ADS.enabled = !!platform.adsReady && !ownsNoAds;
      window.GALRUSH_ADS.lastStatus = ownsNoAds ? 'entitled-no-ads' : (platform.adsReady ? 'ready' : 'sdk-unavailable');
    }
    document.documentElement?.setAttribute?.('data-galrush-no-ads', ownsNoAds ? '1' : '0');
    if (notify) dispatch('galrush:entitlements-updated', { ...entitlements });
  }

  function getBaseSession() {
    try { return basePurchaseApi?.getSession?.() || null; } catch { return null; }
  }

  function syncBackendEntitlements() {
    try {
      const stored = basePurchaseApi?.getEntitlements?.();
      if (stored && typeof stored === 'object') {
        entitlements = {
          no_ads: !!stored.no_ads,
          season_pass: !!stored.season_pass
        };
        applyNoAds({ notify: false });
        return true;
      }
    } catch (error) {
      console.warn('GAL RUSH entitlement sync failed:', error);
    }
    return false;
  }

  async function verifySignedPurchases(signature) {
    if (typeof signature !== 'string' || !signature) {
      return { ok: false, reason: 'signed-purchase-missing' };
    }
    const session = getBaseSession();
    const accessToken = session?.access_token;
    const config = window.GALRUSH_BACKEND_CONFIG || {};
    if (!accessToken) return { ok: false, reason: 'authentication-required' };
    if (!config.url || !config.publishableKey) return { ok: false, reason: 'backend-unavailable' };

    try {
      const response = await fetch(config.url.replace(/\/+$/, '') + '/functions/v1/galrush-yandex-purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: config.publishableKey,
          Authorization: 'Bearer ' + accessToken
        },
        body: JSON.stringify({ signature })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.ok !== true) {
        return { ok: false, reason: result?.error || 'purchase-verification-failed', status: response.status };
      }
      return { ok: true, result };
    } catch (error) {
      return { ok: false, reason: 'purchase-verification-unavailable', message: String(error?.message || error) };
    }
  }

  async function refreshPurchases() {
    if (!payments || typeof payments.getPurchases !== 'function') return false;
    const session = getBaseSession();
    if (!session?.access_token) {
      entitlements = { no_ads: false, season_pass: false };
      applyNoAds();
      return false;
    }
    try {
      const response = await payments.getPurchases();
      const signature = typeof response === 'string' ? response : response?.signature;
      if (typeof signature !== 'string' || !signature) throw new Error('Yandex Games did not return a signed purchase list.');
      const verified = await verifySignedPurchases(signature);
      if (!verified.ok) throw new Error(verified.reason);
      await basePurchaseApi?.refresh?.();
      syncBackendEntitlements();
      return true;
    } catch (error) {
      console.warn('GAL RUSH Yandex purchase restore failed:', error);
      syncBackendEntitlements();
      return false;
    }
  }

  const purchaseApi = {
    has(productKey) {
      return !!entitlements[productKey];
    },
    isAvailable(productKey) {
      return !!payments && PRODUCT_KEYS.has(productKey) && catalog.some(item => item?.id === productKey);
    },
    getCatalog() {
      return catalog.slice();
    },
    getProduct(productKey) {
      return catalog.find(item => item?.id === productKey) || null;
    },
    async refresh() {
      return refreshPurchases();
    },
    async purchase(productKey) {
      if (!PRODUCT_KEYS.has(productKey)) return { ok: false, reason: 'unknown-product' };
      if (!payments || typeof payments.purchase !== 'function') return { ok: false, reason: 'payments-unavailable' };
      if (!catalog.some(item => item?.id === productKey)) return { ok: false, reason: 'product-not-configured' };
      if (entitlements[productKey]) return { ok: true, alreadyOwned: true };
      if (!getBaseSession()?.access_token) return { ok: false, reason: 'authentication-required' };

      try {
        const result = await payments.purchase({
          id: productKey,
          developerPayload: JSON.stringify({ game: 'gal-rush', product_key: productKey })
        });
        const signature = typeof result === 'string' ? result : result?.signature;
        const verified = await verifySignedPurchases(signature);
        if (!verified.ok) return verified;

        await basePurchaseApi?.refresh?.();
        syncBackendEntitlements();
        if (!entitlements[productKey]) {
          return { ok: false, reason: 'entitlement-not-confirmed' };
        }
        return { ok: true };
      } catch (error) {
        return { ok: false, reason: 'purchase-cancelled-or-failed', message: String(error?.message || error) };
      }
    },
    signIn: undefined,
    signUp: undefined,
    isAuthenticated() { return !!getBaseSession()?.access_token; }
  };

  // Keep the existing account helpers, but make Yandex Games the only
  // purchase authority inside this dedicated Yandex build.
  const currentPurchaseDescriptor = Object.getOwnPropertyDescriptor(window, 'GALRUSH_PURCHASES');
  let basePurchaseApi = window.GALRUSH_PURCHASES || {};
  if (!currentPurchaseDescriptor || currentPurchaseDescriptor.configurable !== false) {
    Object.defineProperty(window, 'GALRUSH_PURCHASES', {
      configurable: true,
      enumerable: true,
      get() { return purchaseApi; },
      set(value) {
        if (value && value !== purchaseApi && typeof value === 'object') {
          basePurchaseApi = value;
          if (typeof value.signIn === 'function') purchaseApi.signIn = value.signIn.bind(value);
          if (typeof value.signUp === 'function') purchaseApi.signUp = value.signUp.bind(value);
        }
      }
    });
  } else {
    console.warn('GAL RUSH could not install the Yandex purchase adapter.');
  }
  if (typeof basePurchaseApi.signIn === 'function') purchaseApi.signIn = basePurchaseApi.signIn.bind(basePurchaseApi);
  if (typeof basePurchaseApi.signUp === 'function') purchaseApi.signUp = basePurchaseApi.signUp.bind(basePurchaseApi);
  if (typeof basePurchaseApi.getSession === 'function') purchaseApi.getSession = basePurchaseApi.getSession.bind(basePurchaseApi);
  Object.defineProperty(purchaseApi, 'status', {
    enumerable: true,
    get() { return platform.paymentsReady ? 'yandex-ready' : 'yandex-payments-unavailable'; }
  });

  function showFullscreenAd() {
    if (!platform.adsReady || !ysdk?.adv?.showFullscreenAdv || entitlements.no_ads || fullscreenInFlight) return false;
    if (Date.now() - lastFullscreenAt < FULLSCREEN_MIN_INTERVAL_MS) return false;
    fullscreenInFlight = true;
    return new Promise(resolve => {
      let settled = false;
      const timer = setTimeout(() => finish(false), 45000);
      function finish(wasShown) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fullscreenInFlight = false;
        resumeGameplay();
        window.GALRUSH_ADS.lastStatus = wasShown ? 'fullscreen-finished' : 'fullscreen-not-shown';
        resolve(!!wasShown);
      }
      try {
        ysdk.adv.showFullscreenAdv({
          callbacks: {
            onOpen: () => {
              lastFullscreenAt = Date.now();
              window.GALRUSH_ADS.lastStatus = 'fullscreen-open';
              pauseGameplay();
            },
            onClose: wasShown => finish(wasShown),
            onError: () => finish(false)
          }
        });
      } catch (error) {
        console.warn('GAL RUSH Yandex fullscreen ad failed:', error);
        finish(false);
      }
    });
  }

  function showRewardedVideo({ placement, rewardAmount, onReward } = {}) {
    if (!platform.adsReady || !ysdk?.adv?.showRewardedVideo || !placement ||
        !Number.isFinite(Number(rewardAmount)) || Number(rewardAmount) <= 0 || rewardedInFlight) {
      return Promise.resolve({ earned: false, reason: 'rewarded-unavailable' });
    }
    rewardedInFlight = true;
    return new Promise(resolve => {
      let settled = false;
      let earned = false;
      const timer = setTimeout(() => finish(), 60000);
      function finish(wasShown) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        rewardedInFlight = false;
        resumeGameplay();
        window.GALRUSH_ADS.lastStatus = earned ? 'rewarded-earned' : (wasShown ? 'rewarded-closed-without-reward' : 'rewarded-not-shown');
        resolve({ earned, wasShown: !!wasShown });
      }
      try {
        ysdk.adv.showRewardedVideo({
          callbacks: {
            onOpen: () => {
              window.GALRUSH_ADS.lastStatus = 'rewarded-open';
              pauseGameplay();
            },
            onRewarded: () => {
              if (earned) return;
              earned = true;
              try {
                if (typeof onReward === 'function') onReward();
              } catch (error) {
                console.warn('GAL RUSH could not apply the rewarded-video callback:', error);
              }
            },
            onClose: wasShown => finish(wasShown),
            onError: () => finish(false)
          }
        });
      } catch (error) {
        console.warn('GAL RUSH Yandex rewarded video failed:', error);
        finish(false);
      }
    });
  }

  window.GALRUSH_ADS = {
    provider: 'yandex-games',
    enabled: false,
    ready: false,
    lastStatus: 'initializing',
    showAdBreak: showFullscreenAd,
    showRewardedAd: showRewardedVideo
  };

  async function initialize() {
    if (!window.YaGames || typeof window.YaGames.init !== 'function') {
      window.GALRUSH_ADS.lastStatus = 'yandex-sdk-not-found';
      console.warn('GAL RUSH Yandex SDK is not available. Open this package in Yandex Games to test monetization.');
      dispatch('galrush:platform-unavailable', { platform: 'yandex-games' });
      return;
    }

    try {
      ysdk = await window.YaGames.init();
      platform.isYandexGames = true;
      platform.adsReady = !!(ysdk.adv && typeof ysdk.adv.showFullscreenAdv === 'function' &&
        typeof ysdk.adv.showRewardedVideo === 'function');
      platform.ready = true;
      window.GALRUSH_ADS.ready = platform.adsReady;
      window.GALRUSH_ADS.enabled = platform.adsReady;
      window.GALRUSH_ADS.lastStatus = platform.adsReady ? 'ready' : 'ads-unavailable';

      if (typeof ysdk.on === 'function') {
        ysdk.on('game_api_pause', pauseGameplay);
        ysdk.on('game_api_resume', resumeGameplay);
      }

      // The game is playable now. Do not hold LoadingAPI.ready() on payment
      // catalog/network requests; purchases can finish initializing in parallel.
      if (ysdk.features?.LoadingAPI?.ready) ysdk.features.LoadingAPI.ready();
      dispatch('galrush:platform-ready', {
        platform: 'yandex-games',
        adsReady: platform.adsReady,
        paymentsReady: false,
        products: []
      });

      try {
        if (typeof ysdk.getPayments === 'function') {
          payments = await ysdk.getPayments({ signed: true });
        } else {
          payments = ysdk.payments || null;
        }
      } catch (error) {
        console.warn('GAL RUSH Yandex payments initialization failed:', error);
      }

      if (payments && typeof payments.getCatalog === 'function') {
        try {
          const products = await payments.getCatalog();
          catalog = Array.isArray(products) ? products : [];
        } catch (error) {
          console.warn('GAL RUSH Yandex product catalog failed:', error);
          catalog = [];
        }
      }

      platform.paymentsReady = !!(payments && typeof payments.purchase === 'function' &&
        typeof payments.getPurchases === 'function' && typeof payments.getCatalog === 'function');
      await refreshPurchases();

      dispatch('galrush:platform-ready', {
        platform: 'yandex-games',
        adsReady: platform.adsReady,
        paymentsReady: platform.paymentsReady,
        products: catalog.map(item => item.id)
      });
    } catch (error) {
      window.GALRUSH_ADS.lastStatus = 'yandex-sdk-initialization-failed';
      console.warn('GAL RUSH Yandex SDK initialization failed:', error);
      dispatch('galrush:platform-unavailable', { platform: 'yandex-games' });
    }
  }

  document.addEventListener('galrush:entitlements-updated', () => {
    syncBackendEntitlements();
  });
  document.addEventListener('galrush:session-updated', () => { refreshPurchases().catch(() => {}); });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
