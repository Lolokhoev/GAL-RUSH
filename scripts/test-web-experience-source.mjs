import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const app = read('public/gal-rush-web-experience.js');
const attach = read('scripts/attach-v2.mjs');
const serviceWorker = read('public/sw.js');
const packageJson = JSON.parse(read('package.json'));

test('web-only experience is attached to the web build, not the offline APK', () => {
  const offline = attach.slice(attach.indexOf('if (offlineBuild) {'), attach.indexOf('const tags = offlineBuild ? ['));
  const webTags = attach.slice(attach.indexOf('] : [', attach.indexOf('const tags = offlineBuild ? [')));
  assert.ok(webTags.includes('gal-rush-web-experience.js'));
  assert.equal(offline.includes('gal-rush-web-experience.js'), false);
  assert.equal(attach.includes("./gal-rush-web-experience.js"), true);
});

test('the setup wizard presents the three requested playable modes in sequence', () => {
  for (const mode of ['race', 'classic', 'center']) assert.ok(app.includes(mode));
  assert.ok(app.includes('НАСТРОЙКА ПАРТИИ · ШАГ '));
  assert.ok(app.includes('data-next'));
  assert.ok(app.includes('data-start-game'));
  assert.ok(app.includes("player:{x:3,y:8},bot:{x:4,y:8}"));
  assert.ok(app.includes("player:{x:4,y:8},bot:{x:4,y:0}"));
  assert.ok(app.includes("if(game.mode==='center')return p.x===4&&p.y===4"));
  assert.ok(app.includes("if(game.mode==='race')return p.y===0"));
});

test('bot difficulty and limited/infinite obstacle rules affect game logic', () => {
  for (const difficulty of ['easy', 'normal', 'hard', 'expert']) assert.ok(app.includes("id:'" + difficulty + "'"));
  assert.ok(app.includes("obstacles==='infinite'"));
  assert.ok(app.includes("if(!game.infinite&&actor.walls<=0)"));
  assert.ok(app.includes("if(!game.infinite)actor.walls--"));
  assert.ok(app.includes('function botTurn()'));
  assert.ok(app.includes('function pathToGoal('));
  assert.ok(app.includes('pathToGoal(game.players[rivalIndex]'));
  assert.ok(app.includes('function validWall(w)'));
});

test('the four themes, sound and animation settings are persisted locally', () => {
  for (const theme of ['bright', 'dark', 'blue', 'red']) assert.ok(app.includes(theme));
  assert.ok(app.includes('data-pref="sound"'));
  assert.ok(app.includes('data-pref="animations"'));
  assert.ok(app.includes("localStorage.getItem(KEY)"));
  assert.ok(app.includes("localStorage.setItem(KEY"));
});

test('the board uses dimensional sphere and obstacle rendering with touch input', () => {
  assert.ok(app.includes('function drawSphere('));
  assert.ok(app.includes('function animateMove('));
  assert.ok(app.includes('requestAnimationFrame(drawBoard)'));
  assert.ok(app.includes('function drawWall('));
  assert.ok(app.includes('createRadialGradient'));
  assert.ok(app.includes('createLinearGradient'));
  assert.ok(app.includes("canvas.addEventListener('pointerup',boardClick)"));
  assert.ok(app.includes("canvas.addEventListener('click',boardClick)"));
  assert.ok(app.includes('board:metrics?.board?{...metrics.board}:null'));
  assert.ok(app.includes('touch-action:manipulation'));
});

test('the web app replaces the old dashboard and omits shop/profile/quests/statistics UI', () => {
  assert.ok(app.includes('#grV2{display:none!important}'));
  assert.ok(app.includes("app.id='galRushWebApp'"));
  for (const unwanted of ['data-tab="shop"', 'data-tab="profile"', 'data-tab="quests"', 'data-tab="statistics"']) {
    assert.equal(app.includes(unwanted), false);
  }
});

test('service worker precaches the new web experience and package scripts run its checks', () => {
  assert.ok(serviceWorker.includes("const CACHE = 'gal-rush-v3.9.0'"));
  assert.ok(serviceWorker.includes("'./gal-rush-web-experience.js'"));
  assert.ok(packageJson.scripts.test.includes('scripts/test-web-experience-source.mjs'));
  assert.ok(packageJson.scripts['test:web-experience'].includes('scripts/test-web-experience-browser.mjs'));
});
