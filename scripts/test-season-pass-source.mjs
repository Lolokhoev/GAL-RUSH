import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8').trim();
const names = Array.from({length:8},(_,i)=>'public/gal-rush-2.8.0-'+String(i+1).padStart(2,'0')+'.txt');
const encoded = names.map(read).join('');
assert.equal(encoded.length,46688,'season-pass runtime bundle length');
const runtime = gunzipSync(Buffer.from(encoded,'base64')).toString('utf8');
for (const marker of [
  "window.GALRUSH_RELEASE={version:'2.8.1'",
  "const ensureSeasonPassState =",
  "const SEASON_PASS_XP_PER_MATCH = 8",
  "window.GALRUSH_SEASON_PASS_API =",
  "claimFreeReward(tier)",
  "premiumStatus: 'not_connected'",
  "if (playedCpu && seasonPass.xp < 9000)"
]) assert.ok(runtime.includes(marker),'Missing season-pass runtime marker: '+marker);
assert.ok(!runtime.includes('claimPremiumReward('),'Premium claims must not be granted on the client.');
const passUi = read('public/gal-rush-season-pass-3.1.0.js');
for (const marker of ['СЕЗОННЫЙ ПРОПУСК · 30 УРОВНЕЙ','ПРЕМИУМ-ПРОПУСК','БЕЗ РЕКЛАМЫ','data-gr31-claim','data-gr31-buy','data-gr31-premium-claim','GALRUSH_PURCHASES']) {
  assert.ok(passUi.includes(marker),'Missing season-pass UI marker: '+marker);
}
console.log('GAL RUSH season-pass runtime and safe premium purchase state passed source checks.');
