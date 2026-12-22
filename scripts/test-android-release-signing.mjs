import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const projectRoot = mkdtempSync(path.join(tmpdir(), 'gal-rush-android-signing-'));
const mainDir = path.join(projectRoot, 'android/app/src/main');
const valuesDir = path.join(mainDir, 'res/values');
const appDir = path.join(projectRoot, 'android/app');
mkdirSync(valuesDir, { recursive: true });

writeFileSync(path.join(mainDir, 'AndroidManifest.xml'),
  '<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application><activity android:name=".MainActivity"/></application></manifest>');
writeFileSync(path.join(valuesDir, 'strings.xml'), '<resources><string name="app_name">GAL RUSH</string></resources>');
writeFileSync(path.join(appDir, 'build.gradle'), [
  "apply plugin: 'com.android.application'",
  'android {',
  '  defaultConfig {',
  '    versionCode 1',
  '    versionName "1.0"',
  '  }',
  '  buildTypes {',
  '    release {',
  '      minifyEnabled true',
  '    }',
  '  }',
  '}'
].join('\n'));
const keystorePath = path.join(appDir, 'upload.jks');
writeFileSync(keystorePath, 'mock keystore bytes');

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configureAndroid = path.join(repoRoot, 'scripts/configure-android.mjs');
const configureSigning = path.join(repoRoot, 'scripts/configure-android-release-signing.mjs');

function run(script, env) {
  const result = spawnSync(process.execPath, [script], { cwd: projectRoot, env: { ...process.env, ...env }, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout || script + ' failed');
  return result.stdout;
}

// Debug mode uses the Google-provided test app id and sets the intended package version.
run(configureAndroid, { ANDROID_RELEASE_BUILD: 'false', ANDROID_VERSION_CODE: '380', ANDROID_VERSION_NAME: '3.8.0' });
let manifest = readFileSync(path.join(mainDir, 'AndroidManifest.xml'), 'utf8');
let strings = readFileSync(path.join(valuesDir, 'strings.xml'), 'utf8');
let gradle = readFileSync(path.join(appDir, 'build.gradle'), 'utf8');
assert.match(manifest, /android:screenOrientation="portrait"/);
assert.match(manifest, /com\.google\.android\.gms\.ads\.APPLICATION_ID/);
assert.match(strings, /ca-app-pub-3940256099942544~3347511713/);
assert.match(gradle, /versionCode\s+380/);
assert.match(gradle, /versionName\s+"3\.8\.0"/);

// Production release without an approved AdMob app id must not ship a Google test id.
run(configureAndroid, { ANDROID_RELEASE_BUILD: 'true', ANDROID_OFFLINE_BUILD: 'true', ADMOB_APP_ID: '', ANDROID_VERSION_CODE: '380', ANDROID_VERSION_NAME: '3.8.0' });
manifest = readFileSync(path.join(mainDir, 'AndroidManifest.xml'), 'utf8');
strings = readFileSync(path.join(valuesDir, 'strings.xml'), 'utf8');
assert.doesNotMatch(manifest, /com\.google\.android\.gms\.ads\.APPLICATION_ID/);
assert.doesNotMatch(strings, /admob_app_id|ca-app-pub-3940256099942544/);
assert.equal((manifest.match(/tools:node="remove"/g)||[]).length, 2);

// Release signing reads secrets from environment variables, never from committed text.
run(configureSigning, {
  ANDROID_KEYSTORE_PATH: keystorePath,
  ANDROID_KEYSTORE_PASSWORD: 'mock-store-password',
  ANDROID_KEY_ALIAS: 'galrush-upload',
  ANDROID_KEY_PASSWORD: 'mock-key-password'
});
gradle = readFileSync(path.join(appDir, 'build.gradle'), 'utf8');
assert.match(gradle, /signingConfigs\s*\{/);
assert.match(gradle, /storeFile file\(System\.getenv\('ANDROID_KEYSTORE_PATH'\)\)/);
assert.match(gradle, /signingConfig signingConfigs\.release/);
assert.doesNotMatch(gradle, /mock-store-password|mock-key-password/);

rmSync(projectRoot, { recursive: true, force: true });
console.log('Android 3.8.0 version metadata, test-vs-production AdMob identifiers, and environment-only release signing passed.');
