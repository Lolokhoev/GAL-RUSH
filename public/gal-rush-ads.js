(() => {
  'use strict';
  const config = window.GALRUSH_ADS_CONFIG || {};
  const provider = String(config.provider || '').trim().toLowerCase();
  const gameId = String(config.gameId || '').trim();
  const READY_TIMEOUT_MS = 12000;
  const IN_FLIGHT_TIMEOUT_MS = 45000;
  const MIN_AD_INTERVAL_MS = 60000;
  let pendingTimer = 0;
  let inFlightTimer = 0;
  let lastRequestAt = 0;
  const nativePlatform = !!(
    window.Capacitor?.isNativePlatform?.() ||
    (window.Capacitor?.getPlatform?.() && window.Capacitor.getPlatform() !== 'web')
  );
  const ads = {
    enabled: provider === 'gamemonetize' && gameId.length > 0 && !nativePlatform,
    ready: false,
    pending: false,
    inFlight: false,
    lastStatus: 'initializing',
    showAdBreak() {
      if (!this.enabled) {
        this.lastStatus = nativePlatform ? 'native-adapter-active' : 'disabled-or-missing-game-id';
        return false;
      }
      if (this.pending || this.inFlight || Date.now() - lastRequestAt < MIN_AD_INTERVAL_MS) {
        this.lastStatus = 'duplicate-or-cooldown';
        return false;
      }
      if (requestAdNow()) return true;
      this.pending = true;
      this.lastStatus = 'waiting-for-sdk';
      pendingTimer = window.setTimeout(() => {
        this.pending = false;
        pendingTimer = 0;
        this.lastStatus = 'sdk-ready-timeout';
      }, READY_TIMEOUT_MS);
      return true;
    }
  };
  function clearPendingTimer() {
    if (pendingTimer) window.clearTimeout(pendingTimer);
    pendingTimer = 0;
  }
  function clearInFlightTimer() {
    if (inFlightTimer) window.clearTimeout(inFlightTimer);
    inFlightTimer = 0;
  }
  function requestAdNow() {
    if (!ads.enabled || !ads.ready || !window.sdk || typeof window.sdk.showBanner !== 'function') return false;
    if (ads.inFlight || Date.now() - lastRequestAt < MIN_AD_INTERVAL_MS) return false;
    clearPendingTimer();
    ads.pending = false;
    ads.inFlight = true;
    lastRequestAt = Date.now();
    try {
      window.sdk.showBanner();
      ads.lastStatus = 'request-sent';
      clearInFlightTimer();
      inFlightTimer = window.setTimeout(() => {
        ads.inFlight = false;
        inFlightTimer = 0;
        ads.lastStatus = 'request-timeout-or-no-fill';
      }, IN_FLIGHT_TIMEOUT_MS);
      return true;
    } catch (error) {
      ads.inFlight = false;
      ads.lastStatus = 'request-failed';
      console.warn('GAL RUSH GameMonetize request failed:', error);
      return false;
    }
  }
  window.GALRUSH_ADS = ads;
  if (!ads.enabled) return;
  window.SDK_OPTIONS = {
    gameId,
    onEvent(event) {
      switch (event && event.name) {
        case 'SDK_READY':
          ads.ready = true;
          ads.lastStatus = 'ready';
          if (ads.pending) requestAdNow();
          break;
        case 'SDK_GAME_PAUSE':
          ads.lastStatus = ads.inFlight ? 'ad-playing' : ads.lastStatus;
          window.GALRUSH_V2_API?.setAdMuted?.(true);
          window.GALRUSH_V2_API?.pause?.();
          window.GALRUSH_EXTENSION_API?.pauseGame?.();
          window.GALRUSH_EXTENSION_API?.setAdMuted?.(true);
          break;
        case 'SDK_GAME_START':
          window.GALRUSH_EXTENSION_API?.setAdMuted?.(false);
          window.GALRUSH_EXTENSION_API?.resumeGame?.();
          window.GALRUSH_V2_API?.setAdMuted?.(false);
          window.GALRUSH_V2_API?.resume?.();
          clearInFlightTimer();
          ads.inFlight = false;
          if (ads.lastStatus === 'ad-playing' || ads.lastStatus === 'request-sent') ads.lastStatus = 'ad-finished';
          break;
      }
    }
  };
  const script = document.createElement('script');
  script.id = 'gamemonetize-sdk';
  script.src = 'https://api.gamemonetize.com/sdk.js';
  script.async = true;
  script.onerror = () => {
    ads.ready = false;
    ads.lastStatus = 'sdk-load-failed';
    if (ads.pending) {
      ads.pending = false;
      clearPendingTimer();
    }
  };
  if (!document.getElementById('gamemonetize-sdk')) {
    const head = document.head || document.getElementsByTagName('head')[0];
    head.appendChild(script);
  }
})();
