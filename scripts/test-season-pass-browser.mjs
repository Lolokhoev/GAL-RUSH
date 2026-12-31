import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview',
  '--host', '127.0.0.1', '--port', '4175', '--strictPort'
], { stdio: 'ignore' });

const injected = `<script>
(() => {
  const errors = [];
  window.addEventListener('error', event => errors.push(String(event.message || event.error || 'window error')));
  window.addEventListener('unhandledrejection', event => errors.push(String(event.reason || 'unhandled rejection')));
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const report = state => {
    document.documentElement.dataset.grSeasonPassE2e = state.passed ? 'passed' : 'failed';
    document.documentElement.dataset.grSeasonPassState = JSON.stringify(state);
  };
  window.addEventListener('load', async () => {
    try {
      await wait(2600);
      const root = document.getElementById('galRushWebApp') || document.getElementById('grV2');
      const api = window.GALRUSH_SEASON_PASS_API;
      if (!root || !api) throw new Error('Season-pass runtime did not attach.');
      const entry = root.querySelector('[data-gr31-open]');
      if (!entry) throw new Error('Season-pass entry is missing from the home screen.');
      entry.click();
      await wait(120);
      const modal = root.querySelector('#gr31-season-modal.open');
      if (!modal) throw new Error('Season-pass modal did not open.');
      const tiers = modal.querySelectorAll('.gr31-tier');
      if (tiers.length !== 30) throw new Error('Expected 30 reward tiers, got ' + tiers.length + '.');
      const track = modal.querySelector('[data-gr31-track]');
      if (!track || !modal.querySelector('[data-gr31-track-next]') || !modal.querySelector('[data-gr31-track-prev]')) throw new Error('Horizontal pass navigation is missing.');
      if (getComputedStyle(track).display !== 'flex' || getComputedStyle(track).overflowX === 'visible') throw new Error('Season rewards must use a horizontal scroll track.');
      const firstCard = track.querySelector('.gr31-tier');
      if (!firstCard || firstCard.getBoundingClientRect().width >= track.getBoundingClientRect().width) throw new Error('Reward cards must form a sideways carousel, not a vertical list.');
      const next = modal.querySelector('[data-gr31-track-next]');
      next.click();
      await wait(650);
      if (track.scrollLeft <= 0) throw new Error('The next arrow did not scroll the rewards track horizontally.');
      track.scrollTo({left:0,behavior:'instant'});
      await wait(30);
      const premiumProducts = [...modal.querySelectorAll('.gr31-product')];
      const noAds = premiumProducts.find(node => node.textContent.includes('БЕЗ РЕКЛАМЫ'));
      const noAdsButton = noAds?.querySelector('[data-gr31-buy="no_ads"]');
      if (!noAds || !noAdsButton || noAdsButton.disabled) throw new Error('No-ads product must route through the purchase API, not a fake disabled checkout.');
      if (typeof window.GALRUSH_PURCHASES?.purchase !== 'function') throw new Error('Secure purchase API is missing.');
      const before = window.GALRUSH_V2_API.getProfile().gc;
      const claimButton = modal.querySelector('[data-gr31-claim="1"]');
      if (!claimButton) throw new Error('Unlocked free reward button is missing.');
      claimButton.click();
      await wait(120);
      const state = api.getState();
      const after = window.GALRUSH_V2_API.getProfile().gc;
      const duplicate = api.claimFreeReward(1);
      noAdsButton.click();
      await wait(120);
      const accountModal=document.querySelector('[data-account-modal]');
      const accountOpened=accountModal&&!accountModal.hidden;
      const passed = state.level === 30 && state.claimedFree.includes(1) && after === before + 100 && duplicate.ok === false && tiers.length === 30 && errors.length === 0 && accountOpened;
      report({passed, level:state.level, tiers:tiers.length, claimed:state.claimedFree, coinsBefore:before, coinsAfter:after, duplicateClaimRejected:duplicate.ok===false, noAdsCheckoutButtonPresent:!!noAdsButton,guestPurchaseOpensAccount:!!accountOpened,purchaseApiPresent:typeof window.GALRUSH_PURCHASES?.purchase==='function', errors});
    } catch (error) {
      report({passed:false,error:String(error && error.stack || error),errors});
    }
  }, { once: true });
})();
</script>`;

const seed = `<script>localStorage.setItem('galrush_v2_profile_v1', JSON.stringify({gc:120,seasonPass:{seasonId:'season-01',xp:9000,claimedFree:[],boostMatches:0}}));</script>`;
const indexPath = new URL('../dist/index.html', import.meta.url);
const e2ePath = new URL('../dist/__e2e-season-pass.html', import.meta.url);
let html = readFileSync(indexPath, 'utf8');
if (!html.includes('</head>') || !html.includes('</body>')) throw new Error('Built index is missing its document boundaries.');
html = html.replace('</head>', seed + '</head>');
html = html.replace('</body>', injected + '\n</body>');
writeFileSync(e2ePath, html);

async function waitForPreview() {
  for (let i = 0; i < 50; i++) {
    try {
      const response = await fetch('http://127.0.0.1:4175/__e2e-season-pass.html');
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error('Vite preview did not start.');
}

try {
  await waitForPreview();
  const chrome = process.env.CHROME_BIN || 'google-chrome';
  const result = spawnSync(chrome, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--virtual-time-budget=9000', '--dump-dom', 'http://127.0.0.1:4175/__e2e-season-pass.html'
  ], { encoding: 'utf8', timeout: 45000, maxBuffer: 8 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || 'Headless Chrome failed.');
  const match = result.stdout.match(/data-gr-season-pass-state="([^"]+)"/);
  if (!match) throw new Error('Chrome did not return the season-pass test result.');
  const state = JSON.parse(match[1].replaceAll('&quot;', '"').replaceAll('&amp;', '&'));
  if (!state.passed) throw new Error('Season-pass browser test failed: ' + JSON.stringify(state));
  console.log('GAL RUSH season-pass browser test passed: ' + JSON.stringify(state));
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}
