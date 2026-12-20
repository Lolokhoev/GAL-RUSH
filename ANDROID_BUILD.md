# GAL RUSH — Android build

## Requirements
- Node.js 24 and Java 21 (GitHub Actions installs these automatically).
- Capacitor 9.2.0 and @capacitor-community/admob 9.1.0.
- The Android debug workflow restores the compressed HTML source, builds the web bundle, generates the Android project and uploads an APK artifact.

## Build a test APK
1. Open the repository's Actions tab.
2. Run **Build GAL RUSH Android APK**.
3. When complete, open the run's Artifacts section and download `gal-rush-android-debug`.
4. Extract the artifact and install `app-debug.apk` on an Android test device.

The debug build uses Google test ad IDs. Test ads do not generate revenue. Debug APK is not a production-signed release.

## Production advertising
After the app has a public listing in a supported store, configure AdMob and create a Rewarded ad unit. Add GitHub Actions Variables `ADMOB_APP_ID` and `ADMOB_REWARDED_ID`, then rebuild. Never click your own live ads. Fill the public contact in the privacy policy and configure consent/age/content settings first.

## Limitations
The browser wallet is local and can be altered. A production economy requires authenticated accounts, a server-authoritative wallet, server-side match validation and AdMob SSV verification. The included SQL migration is only a schema foundation; no Supabase project has been deployed.
