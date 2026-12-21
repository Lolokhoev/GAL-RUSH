import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const navigation = read('../public/gal-rush-2.1-navigation.js');
const menu = read('../public/gal-rush-main-menu.js');
const runtime = read('../scripts/restore-index.mjs');
const stage2 = read('../public/gal-rush-stage2.js');

test('navigation does not install a document-wide MutationObserver', () => {
  assert.doesNotMatch(navigation, /new\\s+MutationObserver/);
  assert.doesNotMatch(navigation, /observe\\(document\\.documentElement/);
});

test('streak updates avoid redundant DOM writes', () => {
  assert.match(navigation, /if\\(streak\\.textContent!==label\\)streak\\.textContent=label/);
  assert.match(navigation, /if\\(streak\\.title!==title\\)streak\\.title=title/);
});

test('navigation initializes once after the main menu has loaded', () => {
  assert.match(navigation, /if\\(document\\.readyState==='loading'\\)document\\.addEventListener\\('DOMContentLoaded',boot,\\{once:true\\}\\)/);
  assert.match(navigation, /else boot\\(\\);/);
});

test('CPU and local matches start through the game runtime API', () => {
  assert.match(menu, /GALRUSH_EXTENSION_API\\?\\.startMatch/);
  assert.match(runtime, /startMatch\\(mode,level,endless=false\\)/);
  assert.ok(runtime.includes('resetGame();'));
  assert.ok(runtime.includes("modeModal.classList.add('hidden')"));
  assert.doesNotMatch(menu, /requestAnimationFrame\\(\\(\\)=>\\{\\$\\('modeBtn'\\)/);
});

test('online mode opens the room flow instead of pretending a match has started', () => {
  assert.match(menu, /GALRUSH_EXTENSION_API\\?\\.openOnlineSetup/);
  assert.ok(runtime.includes("selectMode('online')"));
});

test('the legacy HUD handler cannot hide the game after a failed menu start', () => {
  assert.doesNotMatch(stage2, /data-action="start"[\\s\\S]{0,180}setTimeout/);
  assert.doesNotMatch(stage2, /data-action="resume"[\\s\\S]{0,180}setTimeout/);
});
