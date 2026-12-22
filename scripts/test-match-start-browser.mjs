import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview',
  '--host', '127.0.0.1', '--port', '4173', '--strictPort'
], { stdio: 'ignore' });

const injected = `<script>
(() => {
  const errors = [];
  window.addEventListener('error', event => errors.push(String(event.message || event.error || 'window error')));
  window.addEventListener('unhandledrejection', event => errors.push(String(event.reason || 'unhandled rejection')));
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const report = state => {
    document.documentElement.dataset.grE2eStart = state.passed ? 'passed' : 'failed';
    document.documentElement.dataset.grE2eState = JSON.stringify(state);
  };
  window.addEventListener('load', async () => {
    try {
      await wait(1800);
      const root = document.getElementById('grV2');
      if (!root || !root.querySelector('.gr29-home')) throw new Error('The active light home menu did not load.');
      if (document.getElementById('grMainMenu')) throw new Error('The obsolete dark menu overlay is still attached.');
      const quick = root.querySelector('#g2-screen .gr29-fast');
      if (!quick) throw new Error('Quick Game button is missing.');
      quick.click();
      await wait(100);
      const picker = document.getElementById('gr36ModeModal');
      if (!picker) throw new Error('Quick Match did not open the mode picker.');
      const difficulty = document.getElementById('gr36Difficulty');
      if (!difficulty) throw new Error('The AI difficulty selector is missing.');
      difficulty.value = 'expert';
      picker.querySelector('[data-gr36-start="ai"]')?.click();
      await wait(250);

      const api = window.GALRUSH_V2_API;
      if (!api || typeof api.getState !== 'function') throw new Error('The visible Quoridor V2 API is not available.');
      const state = api.getState();
      const board = root.querySelector('#g2-screen #g2-board');
      const screen = root.querySelector('#g2-screen');
      const boardRect = board?.getBoundingClientRect();
      const visibleBoard = !!board && !!boardRect && boardRect.width > 250 &&
        boardRect.height > 250 && getComputedStyle(board).display !== 'none' &&
        getComputedStyle(board).visibility !== 'hidden';
      const started = state?.status === 'playing' && state?.mode === 'cpu' &&
        state?.difficulty === 'expert' && root.classList.contains('match') &&
        getComputedStyle(screen).display !== 'none' && visibleBoard &&
        (board?.children.length || 0) >= 20;
      const hintButton = document.getElementById('gr36Hint');
      if (!started) throw new Error('Quoridor V2 did not render an expert AI match: ' +
        JSON.stringify({state, rootClass:root.className, boardChildren:board?.children.length,
          boardWidth:boardRect?.width, screenDisplay:screen && getComputedStyle(screen).display}));
      if (!hintButton || !hintButton.classList.contains('visible')) throw new Error('Tactical hint button is not visible during a V2 match.');
      hintButton.click();
      await wait(50);
      const hintText = document.getElementById('gr36Toast')?.textContent || '';
      if (!hintText.includes('Лучший')) throw new Error('The V2 tactical hint did not produce a recommendation.');
      const reactions = document.querySelectorAll('#grsReactions .emoji').length;
      const setupModalClosed = !root.querySelector('#g2-modal')?.classList.contains('open');
      const passed = started && setupModalClosed && reactions === 13 && errors.length === 0;
      report({passed,engine:'Quoridor V2',state,boardChildren:board?.children.length||0,
        boardWidth:Math.round(boardRect.width),difficulty:'expert',hintText,reactionButtons:reactions,
        setupModalClosed,rootClass:root.className,errors});
    } catch (error) {
      report({passed:false,error:String(error && error.stack || error),errors});
    }
  }, { once: true });
})();
</script>`;
const indexPath = new URL('../dist/index.html', import.meta.url);
const e2ePath = new URL('../dist/__e2e-start.html', import.meta.url);
const html = readFileSync(indexPath, 'utf8');
if (!html.includes('</body>')) throw new Error('Built index.html has no closing body tag.');
writeFileSync(e2ePath, html.replace('</body>', injected + '</body>'));

async function waitForPreview() {
  for (let i = 0; i < 50; i++) {
    try {
      const response = await fetch('http://127.0.0.1:4173/__e2e-start.html');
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
    '--headless=new', '--no-sandbox', '--disable-gpu',
    '--disable-dev-shm-usage', '--disable-background-networking',
    '--no-first-run', '--no-default-browser-check',
    '--window-size=412,915', '--force-device-scale-factor=1',
    '--virtual-time-budget=7000', '--dump-dom',
    'http://127.0.0.1:4173/__e2e-start.html'
  ], { encoding: 'utf8', timeout: 45000, maxBuffer: 8 * 1024 * 1024 });

  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || 'Chrome exited with ' + result.status);
  const dom = result.stdout || '';
  const state = dom.match(/data-gr-e2e-state="([^"]*)"/)?.[1] || 'not reported';
  if (!dom.includes('data-gr-e2e-start="passed"')) {
    throw new Error('GAL RUSH 3.6.1 visible Quoridor V2 match/browser test failed in Chrome. State: ' + state + '\\n' + (result.stderr || ''));
  }
  console.log('Browser E2E passed: light menu → mode picker → visible 9×9 Quoridor V2 expert match → tactical hint → 13 reactions.');
  console.log('Runtime state: ' + state);
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}