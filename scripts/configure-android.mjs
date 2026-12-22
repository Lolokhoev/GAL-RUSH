import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('android/app/src/main');
const manifestPath = path.join(root, 'AndroidManifest.xml');
const stringsPath = path.join(root, 'res/values/strings.xml');
const buildGradlePath = path.resolve('android/app/build.gradle');
if (!fs.existsSync(manifestPath) || !fs.existsSync(stringsPath)) {
  throw new Error('Android project was not generated. Run npx cap add android first.');
}
const appId = process.env.ADMOB_APP_ID || 'ca-app-pub-3940256099942544~3347511713';
let manifest = fs.readFileSync(manifestPath, 'utf8');
if (!/android:screenOrientation="portrait"/.test(manifest)) {
  manifest = manifest.replace(/<activity\b/, '<activity android:screenOrientation="portrait"');
}
if (!manifest.includes('com.google.android.gms.ads.APPLICATION_ID')) {
  manifest = manifest.replace(/<application([\s\S]*?)>/, match => `${match}\n        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="@string/admob_app_id" />`);
  fs.writeFileSync(manifestPath, manifest);
}
let strings = fs.readFileSync(stringsPath, 'utf8');
if (strings.includes('name="admob_app_id"')) strings = strings.replace(/<string name="admob_app_id">[\s\S]*?<\/string>/, `<string name="admob_app_id">${appId}</string>`);
else strings = strings.replace('</resources>', `    <string name="admob_app_id">${appId}</string>\n</resources>`);
fs.writeFileSync(stringsPath, strings);
if (!fs.existsSync(buildGradlePath)) {
  throw new Error('Android app/build.gradle was not generated.');
}
let buildGradle = fs.readFileSync(buildGradlePath, 'utf8');
if (!/versionCode\\s+\\d+/.test(buildGradle) || !/versionName\\s+["'][^"']+["']/.test(buildGradle)) {
  throw new Error('Could not locate Android versionCode/versionName in app/build.gradle.');
}
buildGradle = buildGradle.replace(/versionCode\\s+\\d+/, 'versionCode 361');
buildGradle = buildGradle.replace(/versionName\\s+["'][^"']+["']/, 'versionName "3.6.1"');
fs.writeFileSync(buildGradlePath, buildGradle);
console.log(`Android AdMob App ID configured${process.env.ADMOB_APP_ID ? '' : ' with Google test ID'}; version 3.6.1 (361).`);
