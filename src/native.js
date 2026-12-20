import { AdMob, AdmobConsentStatus } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

const env = import.meta.env || {};
const TEST_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917';
const rewardedId = env.VITE_ADMOB_REWARDED_ID || TEST_REWARDED_ID;
const usingTestAds = !env.VITE_ADMOB_APP_ID || !env.VITE_ADMOB_REWARDED_ID;

async function installNativeAds() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    let consent = await AdMob.requestConsentInfo();
    if (consent?.isConsentFormAvailable && consent?.status === AdmobConsentStatus.REQUIRED) {
      consent = await AdMob.showConsentForm();
    }
    if (!consent?.canRequestAds) {
      window.GALRUSH_ADS = { async showRewardedAd() { return { earned: false, reason: 'consent_required' }; } };
      window.GALRUSH_NATIVE = { ready: false, reason: 'ads_not_allowed_by_consent' };
      return;
    }
    await AdMob.initialize({ maxAdContentRating: 'G' });
    window.GALRUSH_ADS = {
      async showRewardedAd({ placement, rewardAmount }) {
        if (!placement || !Number.isFinite(rewardAmount) || rewardAmount <= 0) return { earned: false };
        try {
          await AdMob.prepareRewardVideoAd({ adId: rewardedId, isTesting: usingTestAds, immersiveMode: true });
          const reward = await AdMob.showRewardVideoAd();
          return { earned: Number(reward?.amount) > 0, rewardType: reward?.type || 'coins' };
        } catch { return { earned: false }; }
      }
    };
    window.GALRUSH_NATIVE = { ready: true, usingTestAds, appIdConfigured: !!env.VITE_ADMOB_APP_ID };
  } catch (error) {
    window.GALRUSH_ADS = { async showRewardedAd() { return { earned: false }; } };
    window.GALRUSH_NATIVE = { ready: false, error: String(error?.message || error) };
  }
}
installNativeAds();
