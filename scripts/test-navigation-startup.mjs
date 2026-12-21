import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const navigation = read('../public/gal-rush-2.1-navigation.js');
const menu = read('../public/gal-rush-main-menu.js');
const runtime = read('../scripts/restore-index.mjs');
const stage2 = read('../public/gal-rush-stage2.js');

test('navigation does not install a document-wide MutationObserver', () => {
  assert.equal(navigation.includes('new MutationObserver'), false);
  assert.equal(navigation.includes('observe(document.documentElement'), false);
});

test('streak updates avoid redundant DOM writes', () => {
  assert.ok(navigation.includes('if(streak.textContent!==label)streak.textContent=label'));
  assert.ok(navigation.includes('if(streak.title!==title)streak.title=title'));
});

test('navigation initializes once after the main menu has loaded', () => {
  assert.ok(navigation.includes("if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true})"));
  assert.ok(navigation.includes('else boot();'));
});

test('CPU and local matches start through the game runtime API', () => {
  assert.ok(menu.includes('window.GALRUSH_EXTENSION_API?.startMatch'));
  assert.ok(runtime.includes('startMatch(mode,level,endless=false)'));
  assert.ok(runtime.includes('resetGame();'));
  assert.ok(runtime.includes("modeModal.classList.add('hidden')"));
  assert.equal(menu.includes("requestAnimationFrame(()=>{$('modeBtn')?.click()"), false);
});

test('the start button owns its click and the setup nav cannot cover the start CTA', () => {
  assert.ok(menu.includes("startButton.addEventListener('click'"));
  assert.ok(menu.includes("event.__galRushLaunchHandled=true"));
  assert.ok(menu.includes("if(e.__galRushLaunchHandled)return;"));
  assert.ok(menu.includes('#grMainMenu[data-page="play"] .gr-bottom-nav{display:none!important}'));
  assert.ok(menu.includes("root.style.display='none'"));
  assert.ok(menu.includes("root.style.removeProperty('display')"));
});

test('failed direct launches fall back to original mode controls and verify runtime state', () => {
  assert.ok(menu.includes("startThroughLegacyControls(mode,selectedDifficulty,chosen==='infinite')"));
  assert.ok(menu.includes('getMatchState?.()'));
  assert.ok(runtime.includes("getMatchState(){ return { state, turn, mode: gameMode, paused: extensionPaused, difficulty, roundDifficulty }; }"));
  assert.ok(menu.includes("showStartError(detail||'MATCH_NOT_CONFIRMED')"));
});

test('online mode opens the room flow instead of pretending a match has started', () => {
  assert.ok(menu.includes('window.GALRUSH_EXTENSION_API?.openOnlineSetup'));
  assert.ok(runtime.includes("selectMode('online')"));
});

test('the legacy HUD handler cannot hide the game after a failed menu start', () => {
  assert.equal(stage2.includes('data-action="start"'), false);
  assert.equal(stage2.includes('data-action="resume"'), false);
});

const boardArt = read('../public/gal-rush-art-patch.js');

test('board artwork resolves from the page URL without an invalid currentScript base', () => {
  assert.ok(boardArt.includes("new URL('./gal-rush-board.webp', location.href)"));
  assert.equal(boardArt.includes('document.currentScript?.src'), false);
});
