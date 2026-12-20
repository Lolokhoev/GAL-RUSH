/**
 * Native Capacitor bridge for GAL RUSH rewarded ads.
 * Test IDs are used until production values are configured in GitHub Actions.
 */
import { AdMob } from '@capacitor-community/admob';

declare global {
  interface ImportMetaEnv { readonly VITE_ADMOB_REWARDED_ID?: string; }
  interface ImportMeta { readonly env: ImportMetaEnv; }
  interface Window {
    GALRUSH_ADS?: {
      showRewardedAd: (input: { placement: string; rewardAmount: number }) => Promise<{ earned: boolean }>;
    };
  }
}

const REWARDED_AD_UNIT_ID = import.meta.env.VITE_ADMOB_REWARDED_ID || 'ca-app-pub-3940256099942544/5224354917';
const USING_TEST_AD = !import.meta.env.VITE_ADMOB_REWARDED_ID;

export async function installGalRushAdBridge(): Promise<void> {
  await AdMob.initialize();
  window.GALRUSH_ADS = {
    async showRewardedAd({ placement, rewardAmount }) {
      if (!placement || rewardAmount <= 0) return { earned: false };
      try {
        await AdMob.prepareRewardVideoAd({ adId: REWARDED_AD_UNIT_ID, isTesting: USING_TEST_AD, immersiveMode: true });
        const reward = await AdMob.showRewardVideoAd();
        return { earned: Number(reward?.amount) > 0 };
      } catch { return { earned: false }; }
    },
  };
}
