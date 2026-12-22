import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('RuStore offline build omits all account, friends, online and Supabase client scripts', () => {
  const attach = read('scripts/attach-v2.mjs');
  assert.match(attach, /process\.env\.GALRUSH_OFFLINE_BUILD === 'true'/);
  assert.match(attach, /gal-rush-offline-3\.7\.0\.js/);
  assert.match(attach, /gal-rush-social-3\.3\.0\.js/);
  assert.match(attach, /gal-rush-backend-config\.js/);
  assert.match(attach, /supabase-js@2\.120\.1/);
  const offlineBranch = attach.slice(attach.indexOf(': ['));
  assert.ok(offlineBranch.includes('gal-rush-offline-3.7.0.js'));
  assert.ok(!offlineBranch.includes('gal-rush-social-3.3.0.js'));
  assert.ok(!offlineBranch.includes('gal-rush-backend-config.js'));
  assert.ok(!offlineBranch.includes('supabase-js@2.120.1'));
});

test('offline edition removes friend and online entry points and keeps local gameplay/profile', () => {
  const offline = read('public/gal-rush-offline-3.7.0.js');
  for (const token of ['GALRUSH_OFFLINE_BUILD', '[data-gr29-online]', '[data-grs-open-friends]',
    '[data-tab="friends"]', '[data-grs-shortcut]', 'ОФЛАЙН-ВЕРСИЯ',
    'no-account-required', 'local-two-player', 'local-store', 'local-replay']) {
    assert.ok(offline.includes(token), 'missing offline behavior: ' + token);
  }
  assert.ok(!offline.includes('supabase'));
  assert.ok(!offline.includes('fetch('));
});

test('RuStore Android release is pinned to offline edition version 3.7.0', () => {
  const workflow = read('.github/workflows/android-release.yml');
  assert.match(workflow, /GALRUSH_OFFLINE_BUILD:\s*'true'/);
  assert.match(workflow, /ANDROID_VERSION_NAME:\s*'3\.7\.0'/);
  assert.match(workflow, /ANDROID_VERSION_CODE:\s*'370'/);
  assert.match(workflow, /Build Russia offline web assets/);
  assert.match(workflow, /gal-rush-3\.7\.0-russia-offline-android-release/);
});
