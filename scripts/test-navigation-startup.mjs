import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const navigation = read('../public/gal-rush-2.1-navigation.js');
const menu = read('../public/gal-rush-home-3.0.2.js');
const runtime = read('../scripts/restore-index.mjs');
const stage2 = read('../public/gal-rush-stage2.js');
const attach = read('./attach-v2.mjs');

test('navigation does not install a document-wide MutationObserver', () => {
  assert.equal(navigation.includes('new MutationObserver'), false);
  assert.equal(navigation.includes('observe(document.documentElement'), false);
});

test('streak updates avoid redundant DOM writes', () => {
  assert.ok(navigation.includes('if(streak.textContent!==label)streak.textContent=label'));
  assert.ok(navigation.includes('if(streak.title!==title)streak.title=title'));
});

test('navigation initializes once after the game runtime is ready', () => {
  assert.ok(navigation.includes("if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true})"));
  assert.ok(navigation.includes('else boot();'));
});

test('the light home menu attaches to the V2 game shell only', () => {
  assert.ok(menu.includes("root=$('#grV2')"));
  assert.ok(menu.includes("root.dataset.version='3.5.0'"));
  assert.ok(menu.includes("nav.innerHTML='<button data-tab=\"home\""));
  assert.ok(menu.includes("data-grs-open-friends"));
  assert.equal(menu.includes('data-tab="rating"'), false);
  assert.ok(menu.includes("data-tab=\"profile\""));
  assert.ok(menu.includes('new MutationObserver(patchScreen)'));
  assert.equal(menu.includes('grMainMenu'), false);
});

test('the home screen exposes quick game, local play and explicit online status', () => {
  assert.ok(menu.includes('data-act="new"'));
  assert.ok(menu.includes('data-act="local"'));
  assert.ok(menu.includes('data-act="infinite"'));
  assert.ok(menu.includes('data-gr29-help'));
  assert.ok(menu.includes('Онлайн с другом'));
  assert.ok(menu.includes('БЕТА · ДРУЗЬЯ'));
  assert.ok(menu.includes('data-grx-open-club'));
  assert.ok(menu.includes('data-tab="friends"'));
  assert.ok(menu.includes('data-tab="club"'));
  assert.ok(menu.includes('four-tab-navigation'));
  assert.equal((menu.match(/data-act="new"/g)||[]).length,1);
  assert.ok(menu.includes("window.GALRUSH_SOCIAL?.open?.('rooms')"));
  assert.ok(menu.includes('СКОРО В GAL RUSH'));
  assert.ok(menu.includes('Случайный подбор соперника'));
  assert.ok(menu.includes('Публичный рейтинг и турниры'));
  assert.ok(menu.includes('Покупки за реальные деньги'));
  assert.ok(menu.includes('В РАЗРАБОТКЕ'));
});

test('the runtime bridge starts supported CPU and local matches and resets the board', () => {
  assert.ok(runtime.includes('startMatch(mode,level,endless=false)'));
  assert.ok(runtime.includes("if(mode!=='cpu'&&mode!=='local')return false"));
  assert.ok(runtime.includes('resetGame();'));
  assert.ok(runtime.includes("modeModal.classList.add('hidden')"));
  assert.ok(runtime.includes('roundDifficulty'));
});

test('old menu injection is removed and the new menu asset is attached', () => {
  assert.ok(runtime.includes("fixedHtml = fixedHtml.replaceAll('<script src=\"./gal-rush-main-menu.js\" defer></script>', '');"));
  assert.ok(attach.includes('gal-rush-home-3.0.2.js'));
  assert.equal(attach.includes("const mainMenuTag"), false);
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
