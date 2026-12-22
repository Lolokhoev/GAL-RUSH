import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const androidRoot = path.resolve('android/app/src/main');
const colors = fs.readFileSync(path.join(androidRoot, 'res/values/colors.xml'), 'utf8');
const styles = fs.readFileSync(path.join(androidRoot, 'res/values/styles.xml'), 'utf8');

function findMainActivities(directory) {
  const found = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...findMainActivities(fullPath));
    else if (entry.isFile() && entry.name === 'MainActivity.java') found.push(fullPath);
  }
  return found;
}

assert.match(colors, /<color name="gal_rush_splash_background">#071A31<\/color>/);
assert.match(styles, /<style name="AppTheme\.NoActionBar"[\s\S]*?<item name="android:windowBackground">@color\/gal_rush_splash_background<\/item>[\s\S]*?<\/style>/);
assert.match(styles, /<style name="AppTheme\.NoActionBarLaunch"[\s\S]*?<item name="windowSplashScreenBackground">@color\/gal_rush_splash_background<\/item>[\s\S]*?<\/style>/);
assert.match(styles, /<item name="postSplashScreenTheme">@style\/AppTheme\.NoActionBar<\/item>/);

const activities = findMainActivities(path.join(androidRoot, 'java'));
assert.equal(activities.length, 1, 'Expected exactly one generated MainActivity.java.');
const mainActivity = fs.readFileSync(activities[0], 'utf8');
assert.ok(mainActivity.includes('GAL_RUSH_BOOT_BACKGROUND'));
assert.ok(mainActivity.includes('getWindow().setBackgroundDrawableResource(R.color.gal_rush_splash_background);'));
assert.ok(mainActivity.includes('getBridge().getWebView().setBackgroundColor(Color.rgb(7, 26, 49));'));

console.log('GAL RUSH Android launch-screen verification passed: native splash, activity window and WebView use the dark startup background.');
