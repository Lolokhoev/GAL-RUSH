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
      const startMode = async mode => {
        click('#g2-screen .gr29-fast');
        await wait(100);
        const picker = document.getElementById('gr36ModeModal');
        if (!picker) throw new Error('Quick Match did not open the mode picker for '+mode+'.');
        if (mode === 'ai') document.getElementById('gr36Difficulty').value = 'expert';
        click('#gr36ModeModal [data-gr36-start="'+mode+'"]');
        await wait(150);
        const state = window.GALRUSH_V2_API?.getState?.();
        if (state?.status !== 'playing') throw new Error('Quoridor V2 did not enter playing state for '+mode+': '+JSON.stringify(state));
        if (mode === 'ai' && (state.mode !== 'cpu' || state.difficulty !== 'expert')) throw new Error('AI mode/difficulty mismatch: '+JSON.stringify(state));
        if (mode === 'local' && state.mode !== 'local') throw new Error('Local two-player mode did not start: '+JSON.stringify(state));
        if (mode === 'practice' && (!state.infiniteWalls || state.mode !== 'cpu')) throw new Error('Free practice mode did not start correctly: '+JSON.stringify(state));
        if (!root.classList.contains('match')) throw new Error('Quoridor V2 did not activate the match screen.');
        const board = root.querySelector('#g2-screen #g2-board');
        if (!board || board.children.length < 20) throw new Error('The actual 9×9 game board did not render for '+mode+'.');
        return state;
      };
      const exitMatch = async () => {
        click('#g2-screen [data-act="surrender"]');
        await wait(50);
        click('#g2-modal [data-act="surrenderConfirm"]');
        await wait(100);
        click('#g2-modal [data-act="home"]');
        await wait(120);
        if (root.classList.contains('match') || !root.querySelector('#g2-screen .gr29-home')) throw new Error('Could not return from match to home.');
      };
      // The replay shortcut must work from the home screen and close cleanly.
      click('#g2-screen [data-gr36-replays]');
      await wait(100);
      const competition = document.getElementById('gr32-modal');
      if (!competition?.classList.contains('open')) throw new Error('Replay history did not open the competition center.');
      const replayTab = competition.querySelector('[data-tab="replays"]');
      if (!replayTab || !replayTab.classList.contains('active')) throw new Error('Replay shortcut did not select the replay tab.');
      click('#gr32-modal [data-gr32-close]');
      await wait(120);
      if (competition.classList.contains('open')) throw new Error('Replay history did not close using its close control.');
      click('#g2-nav [data-tab="home"]');
      await wait(80);
      const aiState = await startMode('ai');
      const hint = document.getElementById('gr36Hint');
      if (!hint || !hint.classList.contains('visible')) throw new Error('Tactical hint control did not appear during an AI match.');
      hint.click();
      await wait(30);
      if (!document.getElementById('gr36Toast')?.textContent.includes('Лучший шаг')) throw new Error('The hint button did not use the Quoridor V2 evaluator.');
      await exitMatch();
      const localState = await startMode('local');
      await exitMatch();
      const practiceState = await startMode('practice');
      await exitMatch();
      report({ passed: errors.length === 0, nav: buttons.length, navSingleRow: true,
        locales: localeApi.languages.length, modes: ['ai','local','practice'], actualV2States: [aiState,localState,practiceState], boardRendered: true, replayTab: true, hint: true, errors });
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
  if (!dom.includes('data-gr36-global="passed"')) throw new Error('GAL RUSH 3.6.1 playable-mode browser test failed. State: ' + state + '\\n' + (result.stderr || ''));
  console.log('GAL RUSH 3.6.1 playable Quoridor V2 modes, compact layout, 12 locales, replay and hint browser test passed. ' + state);
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}