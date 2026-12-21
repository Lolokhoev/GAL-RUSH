import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview',
  '--host', '127.0.0.1', '--port', '4173', '--strictPort'
], { stdio: 'ignore' });

const injected = [
  '<script>',
  '(() => {',
  '  const errors = [];',
  "  window.addEventListener('error', event => errors.push({message:String(event.message || event.error || 'window error'),file:event.filename||'',line:event.lineno||0,stack:event.error?.stack||''}));",
  "  window.addEventListener('unhandledrejection', event => errors.push(String(event.reason || 'unhandled rejection')));",
  '  const click = selector => {',
  '    const element = document.querySelector(selector);',
  "    if (!element) throw new Error('Element not found: ' + selector);",
  '    element.click();',
  '  };',
  "  document.addEventListener('DOMContentLoaded', () => {",
  '    try {',
  "      click('#grMainMenu [data-action=\"play\"]');",
  "      click('#grMainMenu [data-mode-choice=\"cpu\"]');",
  "      const difficulty = document.getElementById('grMenuDifficulty');",
  "      if (!difficulty) throw new Error('Difficulty selector not found.');",
  "      difficulty.value = 'expert';",
  "      difficulty.dispatchEvent(new Event('change', { bubbles: true }));",
  "      click('#grMainMenu [data-action=\"start\"]');",
  '    } catch (error) { errors.push(String(error && error.stack || error)); }',
  '    setTimeout(() => {',
  "      const root = document.getElementById('grMainMenu');",
  "      const board = document.getElementById('boardWrap');",
  "      const runtime = window.GALRUSH_EXTENSION_API?.getMatchState?.();",
  "      const started = runtime?.state === \"playing\" && runtime?.mode === \"cpu\" && runtime?.turn === \"you\" && runtime?.roundDifficulty === \"expert\" &&",
  "        document.body.classList.contains(\"gr-match-active\") &&",
  '        !document.body.classList.contains("gr-menu-open") &&',
  '        !root?.classList.contains("open") && root?.style.display === "none" && board &&',
  '        board.getBoundingClientRect().width > 250 && errors.length === 0;',
  '      document.documentElement.dataset.grE2eStart = started ? "passed" : "failed";',
  '      document.documentElement.dataset.grE2eState = JSON.stringify({',
  '        hasApi: typeof window.GALRUSH_EXTENSION_API?.startMatch === "function",',
  '        bodyClasses: document.body.className,',
  '        menuOpen: !!root?.classList.contains("open"),',
  '        menuDisplay: root?.style.display || "",',
  "        boardWidth: board?.getBoundingClientRect().width || 0, runtime, errors",
  '      });',
  '    }, 850);',
  '  }, { once: true });',
  '})();',
  '</script>'
].join('\n');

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
    '--virtual-time-budget=2500', '--dump-dom',
    'http://127.0.0.1:4173/__e2e-start.html'
  ], { encoding: 'utf8', timeout: 45000, maxBuffer: 8 * 1024 * 1024 });

  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || 'Chrome exited with ' + result.status);
  const dom = result.stdout || '';
  const state = dom.match(/data-gr-e2e-state="([^"]*)"/)?.[1] || 'not reported';
  if (!dom.includes('data-gr-e2e-start="passed"')) {
    throw new Error('CPU match did not launch in headless Chrome. State: ' + state + '\n' + (result.stderr || ''));
  }
  console.log('Browser E2E passed: Play → CPU mode → Expert difficulty → Start → active runtime → menu closed.');
  console.log('Runtime state: ' + state);
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}
