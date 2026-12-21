import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('android/app/src/main');
const manifestPath = path.join(root, 'AndroidManifest.xml');
const stringsPath = path.join(root, 'res/values/strings.xml');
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
console.log(`Android AdMob App ID configured${process.env.ADMOB_APP_ID ? '' : ' with Google test ID'}.`);
