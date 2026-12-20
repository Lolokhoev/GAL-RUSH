# GAL RUSH — Android build

## Requirements
- Node.js 24 and Java 21 (GitHub Actions installs these automatically).
- Capacitor 9.2.0 and @capacitor-community/admob 9.1.0.
- The workflow restores the source from verified Brotli chunks, builds the web bundle, generates the Android project and uploads a debug APK artifact.

## Build a test APK
1. Open the repository → Actions.
2. Select "Build GAL RUSH Android APK" → Run workflow.
3. Wait for all steps to complete successfully.
4. Open the run and download artifact gal-rush-android-debug.
5. Extract and install app-debug.apk on an Android test device.

The default build uses Google's test App ID and Rewarded unit ID. Test ads do not generate revenue. Debug APK is not a production-signed release.

## Production advertising
Only after the app is ready for public release:
1. Create/register GAL RUSH in AdMob.
2. Create a Rewarded ad unit.
3. Add repository Actions Variables ADMOB_APP_ID and ADMOB_REWARDED_ID.
4. Re-run the workflow.

The workflow injects the App ID into AndroidManifest and the rewarded ID into the Vite bundle. Do not click your own live ads. Fill the public contact in the privacy policy and configure consent/age/content settings first.

AdMob requires the app to be publicly available in a supported store and to pass its readiness review for full ad serving. Until that is done, use test IDs only.

## Limitations
The browser wallet is local and can be altered. A production economy requires authenticated accounts, a server-authoritative wallet, server-side match validation and AdMob server-side verification (SSV). The SQL migration is only a starting schema; no Supabase project has been deployed.