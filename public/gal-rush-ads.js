(() => {
  'use strict';
  const config = window.GALRUSH_ADS_CONFIG || {};
  const provider = String(config.provider || '').trim().toLowerCase();
  const gameId = String(config.gameId || '').trim();
  const ads = {
    enabled: provider === 'gamemonetize' && gameId.length > 0,
    ready: false,
    showAdBreak() {
      if (!this.enabled || !window.sdk || typeof window.sdk.showBanner !== 'function') return false;
      try { window.sdk.showBanner(); return true; }
      catch (error) { console.warn('GAL RUSH ad request failed:', error); return false; }
    }
  };
  window.GALRUSH_ADS = ads;
  const nativePlatform = !!(
    window.Capacitor?.isNativePlatform?.() ||
    (window.Capacitor?.getPlatform?.() && window.Capacitor.getPlatform() !== 'web')
  );
  if (!ads.enabled || nativePlatform) return;
  window.SDK_OPTIONS = {
    gameId,
    onEvent(event) {
      switch (event && event.name) {
        case 'SDK_READY': ads.ready = true; break;
        case 'SDK_GAME_PAUSE':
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
          break;
      }
    }
  };
  const script = document.createElement('script');
  script.id = 'gamemonetize-sdk';
  script.src = 'https://api.gamemonetize.com/sdk.js';
  script.async = true;
  script.onerror = () => { ads.ready = false; };
  document.head.appendChild(script);
})();
