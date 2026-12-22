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
  // Remove template permissions before adding merger rules for transitive Android SDK declarations.
  manifest = manifest.replace(/<uses-permission\b(?=[^>]*android:name="android\.permission\.INTERNET")[^>]*\/>\s*/g, '');
  manifest = manifest.replace(/<uses-permission\b(?=[^>]*android:name="android\.permission\.ACCESS_NETWORK_STATE")[^>]*\/>\s*/g, '');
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


const valuesDir = path.join(root, 'res/values');
fs.mkdirSync(valuesDir, { recursive: true });
const splashColor = '#071A31';
const colorsPath = path.join(valuesDir, 'colors.xml');
let colors = fs.existsSync(colorsPath)
  ? fs.readFileSync(colorsPath, 'utf8')
  : '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n</resources>\n';
const splashColorPattern = /<color\s+name="gal_rush_splash_background">[\s\S]*?<\/color>/;
const splashColorXml = '<color name="gal_rush_splash_background">' + splashColor + '</color>';
if (splashColorPattern.test(colors)) {
  colors = colors.replace(splashColorPattern, splashColorXml);
} else {
  colors = colors.replace('</resources>', '    ' + splashColorXml + '\n</resources>');
}
if (!colors.includes('</resources>')) {
  throw new Error('Android colors.xml is malformed; missing </resources>.');
}
fs.writeFileSync(colorsPath, colors);

const stylesPath = path.join(valuesDir, 'styles.xml');
if (!fs.existsSync(stylesPath)) {
  throw new Error('Android styles.xml was not generated.');
}
let styles = fs.readFileSync(stylesPath, 'utf8');
const setStyleItems = (source, styleName, items) => {
  const pattern = new RegExp('(<style name="' + styleName + '"[^>]*>)([\\s\\S]*?)(</style>)');
  const match = source.match(pattern);
  if (!match) throw new Error('Android theme was not found: ' + styleName);
  let body = match[2];
  for (const [name, value] of Object.entries(items)) {
    const itemPattern = new RegExp('<item name="' + name + '">[\\s\\S]*?</item>');
    const item = '        <item name="' + name + '">' + value + '</item>';
    if (itemPattern.test(body)) body = body.replace(itemPattern, item);
    else body += '\n' + item;
  }
  return source.replace(match[0], match[1] + body + '\n    ' + match[3]);
};
styles = setStyleItems(styles, 'AppTheme.NoActionBar', {
  'android:background': '@color/gal_rush_splash_background',
  'android:windowBackground': '@color/gal_rush_splash_background'
});
styles = setStyleItems(styles, 'AppTheme.NoActionBarLaunch', {
  'android:background': '@color/gal_rush_splash_background',
  'android:windowBackground': '@color/gal_rush_splash_background',
  'windowSplashScreenBackground': '@color/gal_rush_splash_background',
  'windowSplashScreenIconBackgroundColor': '@color/gal_rush_splash_background',
  'postSplashScreenTheme': '@style/AppTheme.NoActionBar'
});
fs.writeFileSync(stylesPath, styles);

const javaRoot = path.join(root, 'java');
const findMainActivities = directory => {
  if (!fs.existsSync(directory)) return [];
  const found = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...findMainActivities(fullPath));
    else if (entry.isFile() && entry.name === 'MainActivity.java') found.push(fullPath);
  }
  return found;
};
const mainActivities = findMainActivities(javaRoot);
if (mainActivities.length !== 1) {
  throw new Error('Expected exactly one Android MainActivity.java, found ' + mainActivities.length + '.');
}
const mainActivityPath = mainActivities[0];
let mainActivity = fs.readFileSync(mainActivityPath, 'utf8');
if (!mainActivity.includes('import android.graphics.Color;')) {
  if (mainActivity.includes('import android.os.Bundle;')) {
    mainActivity = mainActivity.replace(
      'import android.os.Bundle;',
      'import android.os.Bundle;\nimport android.graphics.Color;'
    );
  } else {
    mainActivity = mainActivity.replace(
      /^(package [^\n]+;\s*)/m,
      '$1\nimport android.graphics.Color;\n'
    );
  }
}
if (!mainActivity.includes('GAL_RUSH_BOOT_BACKGROUND')) {
  const startupBackground = [
    '        // GAL_RUSH_BOOT_BACKGROUND: prevent the default white WebView frame.',
    '        getWindow().setBackgroundDrawableResource(R.color.gal_rush_splash_background);',
    '        if (getBridge() != null && getBridge().getWebView() != null) {',
    '            getBridge().getWebView().setBackgroundColor(Color.rgb(7, 26, 49));',
    '        }'
  ].join('\n');
  if (mainActivity.includes('EdgeToEdge.enable(this);')) {
    mainActivity = mainActivity.replace(
      'EdgeToEdge.enable(this);',
      'EdgeToEdge.enable(this);\n\n' + startupBackground
    );
  } else if (mainActivity.includes('super.onCreate(savedInstanceState);')) {
    mainActivity = mainActivity.replace(
      'super.onCreate(savedInstanceState);',
      'super.onCreate(savedInstanceState);\n\n' + startupBackground
    );
  } else {
    throw new Error('Could not find a safe insertion point in MainActivity.onCreate().');
  }
}
fs.writeFileSync(mainActivityPath, mainActivity);
console.log('Android launch background configured: #071A31 for system splash, activity window and WebView.');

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
