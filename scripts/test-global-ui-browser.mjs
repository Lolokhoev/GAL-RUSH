import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4180', '--strictPort'
], { stdio: 'ignore' });

const injected = `<script>
(() => {
  const errors = [];
  window.addEventListener('error', event => errors.push(String(event.message || event.error || 'window error')));
  window.addEventListener('unhandledrejection', event => errors.push(String(event.reason || 'unhandled rejection')));
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const click = selector => {
    const node = document.querySelector(selector);
    if (!node) throw new Error('Missing element: ' + selector);
    node.click();
    return node;
  };
  const report = state => {
    document.documentElement.dataset.gr36GlobalState = JSON.stringify(state);
    document.documentElement.dataset.gr36Global = state.passed ? 'passed' : 'failed';
  };
  window.addEventListener('load', async () => {
    try {
      await wait(2600);
      const root = document.getElementById('grV2');
      if (!root || !root.querySelector('.gr29-home')) throw new Error('Home screen did not initialize.');
      const nav = root.querySelector('#g2-nav');
      const buttons = [...nav.querySelectorAll('button[data-tab]')];
      if (buttons.length !== 4) throw new Error('Expected exactly four bottom navigation tabs.');
      const tops = buttons.map(button => Math.round(button.getBoundingClientRect().top));
      if (new Set(tops).size !== 1) throw new Error('Bottom navigation is wrapping to more than one row: ' + JSON.stringify(tops));
      if (getComputedStyle(nav).display !== 'grid') throw new Error('Bottom navigation is not rendered as a grid.');
      if (!document.getElementById('gal-rush-global-360-style')) throw new Error('Compact layout styles were not attached.');
      const localeApi = window.GALRUSH_GLOBAL_360;
      if (!localeApi || localeApi.languages.length !== 12) throw new Error('The 12-language localization module is missing.');
      click('#g2-nav [data-grx-open-club]');
      await wait(100);
      const club = document.getElementById('grxHub');
      if (!club?.classList.contains('open')) throw new Error('Club did not open.');
      click('#grxHub [data-tab="settings"]');
      await wait(100);
      const language = document.getElementById('galRushLocale');
      if (!language || language.options.length !== 12) throw new Error('Language selector does not contain 12 locales.');
      language.value = 'en';
      language.dispatchEvent(new Event('change', { bubbles: true }));
      await wait(100);
      click('#grxClose');
      await wait(100);
      click('#g2-nav [data-tab="home"]');
      await wait(80);
      const homeTab = nav.querySelector('[data-tab="home"]');
      if (!homeTab.textContent.includes('Home')) throw new Error('English navigation translation did not apply.');
      localeApi.setLocale('ru');
      await wait(80);
      click('#g2-screen .gr29-fast');
      await wait(120);
      const modeModal = document.getElementById('gr36ModeModal');
      if (!modeModal) throw new Error('Mode picker did not open from Quick Match.');
      for (const mode of ['ai', 'local', 'practice']) {
        if (!modeModal.querySelector('[data-gr36-start="' + mode + '"]')) throw new Error('Missing supported game mode: ' + mode);
      }
      if (!modeModal.textContent.includes('Corner Mode') || !modeModal.textContent.includes('Center Mode')) throw new Error('Additional Quoridor modes were not clearly marked as coming soon.');
      if (modeModal.querySelector('[data-gr36-start="corner"],[data-gr36-start="center"]')) throw new Error('An unfinished mode was incorrectly made playable.');
      click('#gr36ModeModal [data-gr36-close]');
      await wait(50);
      click('#g2-screen [data-gr36-replays]');
      await wait(100);
      const competition = document.getElementById('gr32-modal');
      if (!competition?.classList.contains('open')) throw new Error('Replay history did not open the competition center.');
      const replayTab = competition.querySelector('[data-tab="replays"]');
      if (!replayTab) throw new Error('Replay history tab is missing.');
      if (!replayTab.classList.contains('active')) throw new Error('Replay shortcut did not select the replay tab.');
      click('#gr32-modal [data-gr32-close]');
      await wait(120);
      if (competition.classList.contains('open')) throw new Error('Replay history did not close using its close control.');
      click('#g2-nav [data-tab="home"]');
      await wait(80);
      click('#g2-screen .gr29-fast');
      await wait(120);
      const secondModeModal = document.getElementById('gr36ModeModal');
      if (!secondModeModal) throw new Error('Quick Match did not reopen the mode picker after replay history closed.');
      click('#gr36ModeModal [data-gr36-start="ai"]');
      await wait(220);
      if (!root.classList.contains('match')) { const matchState=window.GALRUSH_EXTENSION_API?.getMatchState?.(); const toast=document.getElementById('gr36Toast'); throw new Error('AI match did not start after replay close. state='+JSON.stringify(matchState)+' rootClass='+root.className+' pickerPresent='+!!document.getElementById('gr36ModeModal')+' competitionOpen='+!!document.getElementById('gr32-modal')?.classList.contains('open')+' toast='+(toast?.textContent||'')); }
      const hint = document.getElementById('gr36Hint');
      if (!hint || !hint.classList.contains('visible')) throw new Error('Tactical hint control did not appear during a match.');
      hint.click();
      await wait(30);
      if (!document.getElementById('gr36Toast')) throw new Error('Tactical hint feedback is missing.');
      report({ passed: errors.length === 0, nav: buttons.length, navSingleRow: true,
        locales: localeApi.languages.length, modes: ['ai','local','practice'], replayTab: true, hint: true, errors });
    } catch (error) {
      report({ passed: false, error: String(error && error.stack || error), errors });
    }
  }, { once: true });
})();
</script>`;
const indexPath = new URL('../dist/index.html', import.meta.url);
const e2ePath = new URL('../dist/__e2e-global-360.html', import.meta.url);
const html = readFileSync(indexPath, 'utf8');
if (!html.includes('</body>')) throw new Error('Built index.html has no closing body tag.');
writeFileSync(e2ePath, html.replace('</body>', injected + '</body>'));

async function waitForPreview() {
  for (let i=0;i<50;i++) {
    try {
      const response = await fetch('http://127.0.0.1:4180/__e2e-global-360.html');
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve,200));
  }
  throw new Error('Vite preview did not start.');
}

try {
  await waitForPreview();
  const chrome = process.env.CHROME_BIN || 'google-chrome';
  const result = spawnSync(chrome, [
    '--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',
    '--disable-background-networking','--no-first-run','--no-default-browser-check',
    '--window-size=412,915','--force-device-scale-factor=1',
    '--virtual-time-budget=12000','--dump-dom','http://127.0.0.1:4180/__e2e-global-360.html'
  ], { encoding:'utf8', timeout:45000, maxBuffer:8*1024*1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || 'Chrome exited with ' + result.status);
  const dom = result.stdout || '';
  const state = dom.match(/data-gr36-global-state="([^"]*)"/)?.[1] || 'not reported';
  if (!dom.includes('data-gr36-global="passed"')) throw new Error('GAL RUSH 3.6 browser test failed. State: ' + state + '\\n' + (result.stderr || ''));
  console.log('GAL RUSH 3.6 compact layout, 12 locales, modes, replay and hint browser test passed. ' + state);
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}