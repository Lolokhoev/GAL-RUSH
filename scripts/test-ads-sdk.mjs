import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const configSource = readFileSync(new URL('../public/gal-rush-ads-config.js', import.meta.url), 'utf8');
const adapterSource = readFileSync(new URL('../public/gal-rush-ads.js', import.meta.url), 'utf8');

function createHarness(gameId = 'test-game-id') {
  const scripts = [];
  const timers = new Map();
  let timerId = 0;
  const window = {
    GALRUSH_ADS_CONFIG: { provider: 'gamemonetize', gameId },
    setTimeout(callback, delay) {
      const id = ++timerId;
      timers.set(id, { callback, delay });
      return id;
    },
    clearTimeout(id) { timers.delete(id); }
  };
  const head = { appendChild(script) { scripts.push(script); } };
  const document = {
    head,
    createElement(tag) { return { tagName: String(tag).toUpperCase() }; },
    getElementById(id) { return scripts.find(script => script.id === id) || null; },
    getElementsByTagName(tag) { return tag === 'head' ? [head] : []; }
  };
  const sandbox = {
    window, document, console: { warn() {} }, Date,
    setTimeout: window.setTimeout, clearTimeout: window.clearTimeout
  };
  const testConfigSource = configSource.replace(/gameId: ['"][^'"]*['"]/, "gameId: '" + gameId + "'");
  runInNewContext(testConfigSource, sandbox);
  runInNewContext(adapterSource, sandbox);
  return { window, scripts, timers };
}

test('GameMonetize adapter waits for SDK_READY and sends one post-match request', () => {
  const { window, scripts } = createHarness();
  const ads = window.GALRUSH_ADS;
  assert.equal(ads.enabled, true);
  assert.equal(ads.ready, false);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].id, 'gamemonetize-sdk');
  assert.equal(scripts[0].src, 'https://api.gamemonetize.com/sdk.js');
  assert.equal(window.SDK_OPTIONS.gameId, 'test-game-id');

  let requests = 0;
  let pauses = 0;
  let resumes = 0;
  let muted = 0;
  window.GALRUSH_EXTENSION_API = {
    pauseGame() { pauses++; },
    resumeGame() { resumes++; },
    setAdMuted(value) { muted += value ? 1 : -1; }
  };
  window.GALRUSH_V2_API = {
    pause() {},
    resume() {},
    setAdMuted() {}
  };
  window.sdk = { showBanner() { requests++; } };

  assert.equal(ads.showAdBreak(), true);
  assert.equal(ads.pending, true);
  assert.equal(requests, 0, 'ad must not be requested before SDK_READY');

  window.SDK_OPTIONS.onEvent({ name: 'SDK_READY' });
  assert.equal(ads.ready, true);
  assert.equal(ads.pending, false);
  assert.equal(ads.inFlight, true);
  assert.equal(requests, 1);

  assert.equal(ads.showAdBreak(), false, 'duplicate request must be blocked');
  window.SDK_OPTIONS.onEvent({ name: 'SDK_GAME_PAUSE' });
  assert.equal(pauses, 1);
  assert.equal(muted, 1);
  window.SDK_OPTIONS.onEvent({ name: 'SDK_GAME_START' });
  assert.equal(resumes, 1);
  assert.equal(muted, 0);
  assert.equal(ads.inFlight, false);
  assert.equal(requests, 1, 'one completed match must create at most one ad request');
});

test('SDK load failure clears a queued request without granting a reward', () => {
  const { window, scripts } = createHarness();
  const ads = window.GALRUSH_ADS;
  assert.equal(ads.showAdBreak(), true);
  assert.equal(ads.pending, true);
  scripts[0].onerror();
  assert.equal(ads.ready, false);
  assert.equal(ads.pending, false);
  assert.equal(ads.lastStatus, 'sdk-load-failed');
  assert.equal(typeof ads.showRewardedAd, 'undefined');
});

test('restored page loads the dedicated ad configuration and adapter once', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<script src="\.\/gal-rush-ads-config\.js"><\/script>/);
  assert.match(html, /<script src="\.\/gal-rush-ads\.js"><\/script>/);
  assert.doesNotMatch(html, /window\.SDK_OPTIONS\s*=/);
});
