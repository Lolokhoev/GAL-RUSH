import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('android/app/src/main');
const manifestPath = path.join(root, 'AndroidManifest.xml');
const stringsPath = path.join(root, 'res/values/strings.xml');
const buildGradlePath = path.resolve('android/app/build.gradle');
if (!fs.existsSync(manifestPath) || !fs.existsSync(stringsPath)) {
  throw new Error('Android project was not generated. Run npx cap add android first.');
}
const releaseBuild = process.env.ANDROID_RELEASE_BUILD === 'true';
const offlineBuild = process.env.ANDROID_OFFLINE_BUILD === 'true';
const configuredAdMobId = String(process.env.ADMOB_APP_ID || '').trim();
const useAdMob = !!configuredAdMobId || !releaseBuild;
const appId = configuredAdMobId || 'ca-app-pub-3940256099942544~3347511713';
let manifest = fs.readFileSync(manifestPath, 'utf8');
if (offlineBuild) {
  // Remove declarations inherited from the template before adding manifest-merger
  // removal markers for transitive Android libraries.
  for (const permission of ['android.permission.INTERNET','android.permission.ACCESS_NETWORK_STATE']) {
    const escaped = permission.replace(/[.*+?^${}()|[\]\\]/g, '\\if (offlineBuild) {
  // Remove internet/network permissions even if a transitive Android SDK declares them.');
    manifest = manifest.replace(new RegExp('<uses-permission\\\\b(?=[^>]*android:name=["\\\\']' + escaped + '["\\\\'])[^>]*/?>\\\\s*', 'g'), '');
  }
  // Remove internet/network permissions even if a transitive Android SDK declares them.
  if (!manifest.includes('xmlns:tools=')) {
    manifest = manifest.replace(/<manifest\b/, '<manifest xmlns:tools="http://schemas.android.com/tools"');
  }
  for (const permission of ['android.permission.INTERNET','android.permission.ACCESS_NETWORK_STATE']) {
    const marker = 'android:name="' + permission + '" tools:node="remove"';
    if (!manifest.includes(marker)) {
      manifest = manifest.replace('</manifest>', '    <uses-permission ' + marker + ' />\n</manifest>');
    }
  }
}
if (!/android:screenOrientation="portrait"/.test(manifest)) {
  manifest = manifest.replace(/<activity\b/, '<activity android:screenOrientation="portrait"');
}
if (useAdMob) {
  if (!manifest.includes('com.google.android.gms.ads.APPLICATION_ID')) {
    manifest = manifest.replace(/<application([\s\S]*?)>/, match => `${match}\n        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="@string/admob_app_id" />`);
  }
} else {
  manifest = manifest.replace(/\s*<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"[^>]*\/>/g, '');
}
fs.writeFileSync(manifestPath, manifest);
let strings = fs.readFileSync(stringsPath, 'utf8');
if (useAdMob) {
  if (strings.includes('name="admob_app_id"')) strings = strings.replace(/<string name="admob_app_id">[\s\S]*?<\/string>/, `<string name="admob_app_id">${appId}</string>`);
  else strings = strings.replace('</resources>', `    <string name="admob_app_id">${appId}</string>\n</resources>`);
} else {
  strings = strings.replace(/\s*<string name="admob_app_id">[\s\S]*?<\/string>/g, '');
}
fs.writeFileSync(stringsPath, strings);
if (!fs.existsSync(buildGradlePath)) {
  throw new Error('Android app/build.gradle was not generated.');
}
let buildGradle = fs.readFileSync(buildGradlePath, 'utf8');
if (!/versionCode\s+\d+/.test(buildGradle) || !/versionName\s+["'][^"']+["']/.test(buildGradle)) {
  throw new Error('Could not locate Android versionCode/versionName in app/build.gradle.');
}
const versionCode = Number(process.env.ANDROID_VERSION_CODE || 380);
const versionName = String(process.env.ANDROID_VERSION_NAME || '3.8.0');
if (!Number.isInteger(versionCode) || versionCode < 1 || !/^[0-9]+\.[0-9]+\.[0-9]+$/.test(versionName)) {
  throw new Error('Invalid Android version metadata supplied through environment.');
}
buildGradle = buildGradle.replace(/versionCode\s+\d+/, 'versionCode ' + versionCode);
buildGradle = buildGradle.replace(/versionName\s+["'][^"']+["']/, 'versionName "' + versionName + '"');
fs.writeFileSync(buildGradlePath, buildGradle);
console.log('Android build configured; version ' + versionName + ' (' + versionCode + '); native AdMob ' + (useAdMob ? 'enabled' : 'disabled for release') + '; internet permission ' + (offlineBuild ? 'removed' : 'unchanged') + '.');
