import fs from 'node:fs';
import path from 'node:path';

const buildGradlePath = path.resolve('android/app/build.gradle');
const keystorePath = process.env.ANDROID_KEYSTORE_PATH;
const required = ['ANDROID_KEYSTORE_PASSWORD', 'ANDROID_KEY_ALIAS', 'ANDROID_KEY_PASSWORD'];

if (!fs.existsSync(buildGradlePath)) {
  throw new Error('Android app/build.gradle was not generated.');
}
if (!keystorePath || !fs.existsSync(path.resolve(keystorePath))) {
  throw new Error('ANDROID_KEYSTORE_PATH must point to the uploaded release keystore.');
}
for (const name of required) {
  if (!process.env[name]) throw new Error(name + ' is required to sign a release build.');
}

let source = fs.readFileSync(buildGradlePath, 'utf8');
if (!/android\s*\{/.test(source) || !/buildTypes\s*\{/.test(source)) {
  throw new Error('Unsupported Android Gradle template: android/buildTypes blocks were not found.');
}

if (!/signingConfigs\s*\{/.test(source)) {
  const block = [
    'signingConfigs {',
    '    release {',
    "        storeFile file(System.getenv('ANDROID_KEYSTORE_PATH'))",
    "        storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')",
    "        keyAlias System.getenv('ANDROID_KEY_ALIAS')",
    "        keyPassword System.getenv('ANDROID_KEY_PASSWORD')",
    '    }',
    '}',
    '',
    'buildTypes {'
  ].join('\n');
  source = source.replace(/buildTypes\s*\{/, block);
}

const buildTypesStart = source.indexOf('buildTypes {');
const releaseStart = source.indexOf('release {', buildTypesStart);
if (buildTypesStart < 0 || releaseStart < 0) {
  throw new Error('Could not locate buildTypes.release in Android Gradle file.');
}
const releaseOpenBrace = source.indexOf('{', releaseStart);
const releasePreview = source.slice(releaseOpenBrace + 1, releaseOpenBrace + 1200);
if (!releasePreview.includes('signingConfig signingConfigs.release')) {
  source = source.slice(0, releaseOpenBrace + 1) +
    '\n            signingConfig signingConfigs.release' +
    source.slice(releaseOpenBrace + 1);
}

fs.writeFileSync(buildGradlePath, source, 'utf8');
console.log('Android release signing configured from protected environment variables. No signing secrets were written to the repository.');
