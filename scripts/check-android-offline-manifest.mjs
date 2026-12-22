import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const roots = [
  'android/app/build/intermediates/merged_manifest',
  'android/app/build/intermediates/merged_manifests',
  'android/app/build/intermediates/packaged_manifests'
].filter(pathExists);

function pathExists(value) {
  try { return statSync(value).isDirectory(); } catch { return false; }
}

const manifests = [];
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (entry.isFile() && entry.name === 'AndroidManifest.xml') manifests.push(target);
  }
}
for (const root of roots) walk(root);

if (!manifests.length) {
  throw new Error('No merged Android manifests were found. Run the Android manifest processing/build task first.');
}

const failures = [];
for (const file of manifests) {
  const xml = readFileSync(file, 'utf8');
  for (const permission of ['android.permission.INTERNET','android.permission.ACCESS_NETWORK_STATE']) {
    if (xml.includes(permission)) failures.push(file + ' still declares ' + permission);
  }
}
if (failures.length) {
  throw new Error('RuStore offline Android manifest is not offline:\\n' + failures.join('\\n'));
}
console.log('Verified ' + manifests.length + ' merged Android manifest(s): no INTERNET or ACCESS_NETWORK_STATE permissions.');
