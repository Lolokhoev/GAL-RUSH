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
      await wait(1600);
      const root = document.getElementById('grV2');
      if (!root || !root.querySelector('.gr29-home')) throw new Error('The active light home menu did not load.');
      if (document.getElementById('grMainMenu')) throw new Error('The obsolete dark menu overlay is still attached.');
      const quick = root.querySelector('#g2-screen .gr29-fast');
      if (!quick) throw new Error('Quick Game button is missing.');
      quick.click();
      await wait(120);
      const modePicker = document.getElementById('gr36ModeModal');
      if (!modePicker) throw new Error('Quick Game did not open the GAL RUSH 3.6 mode picker.');
      const difficultyPicker = document.getElementById('gr36Difficulty');
      if (!difficultyPicker) throw new Error('AI difficulty selector is missing from the mode picker.');
      difficultyPicker.value = 'expert';
      modePicker.querySelector('[data-gr36-start="ai"]')?.click();
      await wait(180);
      const api = window.GALRUSH_EXTENSION_API;
      if (typeof api?.startMatch !== 'function') throw new Error('Game runtime start API is missing.');
      const modeState = api.getMatchState();
      const started = modeState?.state === 'playing' && modeState?.mode === 'cpu' && modeState?.roundDifficulty === 'expert';
      const runtime = api.getMatchState();
      const board = document.getElementById('boardWrap');
      const social = window.GALRUSH_SOCIAL;
      const overlays = window.GALRUSH_OVERLAYS;
      const reactionButtons = document.querySelectorAll('#grsReactions .emoji').length;
      const settingsModal=root.querySelector('#g2-modal');
      const settingsWasOpen=!!settingsModal?.classList.contains('open');
      settingsModal?.classList.remove('open');
      overlays?.refresh?.();
      const modalHostReleased=!root.classList.contains('gr-modal-host');
      settingsModal?.classList.add('open');
      overlays?.refresh?.();
      const modalStackRaised=!!overlays&&root.classList.contains('gr-modal-host')&&
        Number.parseInt(getComputedStyle(root).zIndex,10)>=2147483000&&
        Number.parseInt(getComputedStyle(settingsModal).zIndex,10)>=2147483000;
      if(!settingsWasOpen)settingsModal?.classList.remove('open');
      overlays?.refresh?.();
      const fixture = document.createElement('div');
      fixture.style.cssText='position:fixed;inset:20px;z-index:100;background:#fff;padding:24px';
      fixture.innerHTML='<div><h2>ПАРТИЯ ЗАВЕРШЕНА</h2><button>РЕВАНШ</button></div>';
      root.appendChild(fixture);
      social?.fixResultLayer?.();
      const resultLayerRaised = fixture.style.zIndex === '15000';
      const boardHiddenForResult = board?.style.visibility === 'hidden';
      fixture.remove();
      social?.fixResultLayer?.();
      const boardRestored = board?.style.visibility !== 'hidden';
      const passed = started &&
        runtime?.state === 'playing' && runtime?.mode === 'cpu' &&
        runtime?.turn === 'you' && runtime?.roundDifficulty === 'expert' &&
        board &&
        board.getBoundingClientRect().width > 250 &&
        root.getBoundingClientRect().width > 250 &&
        getComputedStyle(root).display !== 'none' &&
        !!social && reactionButtons === 13 && modalStackRaised && modalHostReleased &&
        resultLayerRaised && boardHiddenForResult && boardRestored &&
        errors.length === 0;
      report({passed,menuVersion:root.dataset.version,hasLegacyOverlay:!!document.getElementById('grMainMenu'),setupModalStillOpen:!!root.querySelector('#g2-modal.open'),
        boardWidth:board?.getBoundingClientRect().width||0,reactionButtons,modalStackRaised,modalHostReleased,resultLayerRaised,boardHiddenForResult,boardRestored,runtime,errors});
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
    throw new Error('GAL RUSH 3.6.0 mode-picker/match/result/reaction browser test failed in Chrome. State: ' + state + '\\n' + (result.stderr || ''));
  }
  console.log('Browser E2E passed: light menu → mode picker → expert match → 13 reactions → modal stack → result overlay hide/restore.');
  console.log('Runtime state: ' + state);
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}
