import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'com.galrush.game',
  appName: 'GAL RUSH',
  webDir: 'dist',
  server: { androidScheme: 'https' },
  android: { allowMixedContent: false },
  plugins: {
    SystemBars: {
      // CSS inset variables also cover older Android WebView versions.
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover'
    }
  }
};
export default config;
