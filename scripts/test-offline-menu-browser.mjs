import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview',
  '--host', '127.0.0.1', '--port', '4182', '--strictPort'
], { stdio: 'ignore' });

const injected = "<script>\n(() => {\n  const errors = [];\n  window.addEventListener('error', event => errors.push(String(event.message || event.error || 'window error')));\n  window.addEventListener('unhandledrejection', event => errors.push(String(event.reason || 'unhandled rejection')));\n  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));\n  const report = state => {\n    document.documentElement.dataset.gr38State = JSON.stringify(state);\n    document.documentElement.dataset.gr38Result = state.passed ? 'passed' : 'failed';\n  };\n  window.addEventListener('load', async () => {\n    try {\n      await wait(3000);\n      const root = document.getElementById('grV2');\n      const menu = document.getElementById('grOfflineHome');\n      if (!root || !menu) {\n        const diagnostic = {\n          rootPresent:!!root, screenPresent:!!document.getElementById('g2-screen'),\n          boardPresent:!!document.getElementById('g2-board'),\n          extensionApi:!!window.GALRUSH_EXTENSION_API,\n          extensionKeys:window.GALRUSH_EXTENSION_API?Object.keys(window.GALRUSH_EXTENSION_API):[],\n          v2Api:!!window.GALRUSH_V2_API,\n          v2Keys:window.GALRUSH_V2_API?Object.keys(window.GALRUSH_V2_API):[],\n          release:window.GALRUSH_RELEASE||null,\n          rootCandidates:[...document.querySelectorAll('[id]')].map(node=>node.id).filter(id=>/gr|game|screen|board/i.test(id)).slice(0,40),\n          scripts:[...document.scripts].map(script=>script.getAttribute('src')||'inline').slice(-14),\n          errors\n        };\n        report({passed:false,error:'Minimal offline menu did not initialize.',diagnostic,errors});\n        throw new Error('Minimal offline menu did not initialize: '+JSON.stringify(diagnostic));\n      }\n      const modes = [...menu.querySelectorAll('[data-mode]')].map(button => button.dataset.mode);\n      if (modes.join(',') !== 'ai,local,practice') throw new Error('Unexpected game modes: ' + JSON.stringify(modes));\n      const levels = [...menu.querySelectorAll('[data-level]')].map(button => button.dataset.level);\n      if (levels.join(',') !== 'easy,normal,hard,expert') throw new Error('Unexpected difficulty list: ' + JSON.stringify(levels));\n      const nav = root.querySelector('#g2-nav');\n      if (nav && getComputedStyle(nav).display !== 'none') throw new Error('Old bottom navigation is visible.');\n      for (const selector of ['#grxHub','#grsModal','#gr32-modal','#gr31-season-modal','#gr36ModeModal']) {\n        if (document.querySelector(selector)) throw new Error('Unexpected extra interface module: ' + selector);\n      }\n      if (window.GALRUSH_SOCIAL || window.GALRUSH_GLOBAL_360 || window.GALRUSH_EXPANSION) throw new Error('An extra social/club/global module was loaded.');\n      const externalScripts = [...document.scripts].filter(script => script.src && new URL(script.src, location.href).origin !== location.origin);\n      if (externalScripts.length) throw new Error('Offline build loaded remote JavaScript: ' + externalScripts.map(script=>script.src).join(', '));\n      const externalStyles = [...document.querySelectorAll('link[rel=stylesheet]')].filter(link => link.href && new URL(link.href, location.href).origin !== location.origin);\n      if (externalStyles.length) throw new Error('Offline build loaded remote stylesheets: ' + externalStyles.map(link=>link.href).join(', '));\n      const bounds = menu.getBoundingClientRect();\n      if (bounds.width < 300 || bounds.height < 500) throw new Error('The simplified menu does not fill the mobile screen: ' + JSON.stringify({width:bounds.width,height:bounds.height}));\n      menu.querySelector('[data-level=\"expert\"]').click();\n      if (window.GALRUSH_OFFLINE_MENU.getDifficulty() !== 'expert') throw new Error('Difficulty selection did not update.');\n      if (!window.GALRUSH_V2_API || typeof window.GALRUSH_V2_API.getState !== 'function') throw new Error('Quoridor V2 game engine is missing.');\n      if (!window.GALRUSH_OFFLINE_MENU.start('ai')) throw new Error('AI match failed to start.');\n      await wait(180);\n      let state = window.GALRUSH_V2_API?.getState?.();\n      const board = root.querySelector('#g2-screen #g2-board');\n      const rect = board?.getBoundingClientRect();\n      if (state?.status !== 'playing' || state?.mode !== 'cpu' || state?.difficulty !== 'expert' || !root.classList.contains('match')) {\n        throw new Error('AI expert mode failed: ' + JSON.stringify(state));\n      }\n      if (!board || !rect || rect.width < 260 || rect.height < 260 || board.children.length < 20) {\n        throw new Error('Game board is too small or was not rendered: ' + JSON.stringify({width:rect?.width,height:rect?.height,children:board?.children.length}));\n      }\n      const exitMatch = async () => {
        const surrender = root.querySelector('#g2-screen [data-act="surrender"]');
        if (!surrender) throw new Error('Surrender/exit control is missing in an active match.');
        surrender.click();
        await wait(60);
        const confirm = root.querySelector('#g2-modal [data-act="surrenderConfirm"]');
        if (!confirm) throw new Error('Surrender confirmation dialog did not open.');
        confirm.click();
        await wait(100);
        const homeButton = root.querySelector('#g2-modal [data-act="home"]');
        if (homeButton) {
          homeButton.click();
          await wait(120);
        }
        if (root.classList.contains('match')) throw new Error('Match did not close and return to menu.');
      };
      await exitMatch();
      if (!window.GALRUSH_OFFLINE_MENU.start('local')) throw new Error('Local two-player mode failed to start.');\n      await wait(100);\n      state = window.GALRUSH_V2_API?.getState?.();\n      if (state?.status !== 'playing' || state?.mode !== 'local') throw new Error('Local mode state mismatch: ' + JSON.stringify(state));\n      await exitMatch();
      if (!window.GALRUSH_OFFLINE_MENU.start('practice')) throw new Error('Practice mode failed to start.');\n      await wait(100);\n      state = window.GALRUSH_V2_API?.getState?.();\n      if (state?.status !== 'playing' || state?.mode !== 'cpu' || state?.infiniteWalls !== true) throw new Error('Practice mode state mismatch: ' + JSON.stringify(state));\n      report({passed:errors.length===0,modes,levels,difficulty:'expert',board:{width:Math.round(rect.width),height:Math.round(rect.height),cells:board.children.length},states:'AI + local + practice',extraModules:false,externalScripts:0,externalStyles:0,errors});\n    } catch (error) {\n      if (!document.documentElement.dataset.gr38Result) report({passed:false,error:String(error && error.stack || error),errors});\n    }\n  }, { once:true });\n})();\n</script>";
const indexPath = new URL('../dist/index.html', import.meta.url);
const e2ePath = new URL('../dist/__e2e-offline-380.html', import.meta.url);
const html = readFileSync(indexPath, 'utf8');
if (!html.includes('</body>')) throw new Error('Built index.html has no closing body tag.');
writeFileSync(e2ePath, html.replace('</body>', injected + '</body>'));

async function waitForPreview() {
  for (let i=0;i<50;i++) {
    try {
      const response = await fetch('http://127.0.0.1:4182/__e2e-offline-380.html');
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
    '--virtual-time-budget=12000','--dump-dom','http://127.0.0.1:4182/__e2e-offline-380.html'
  ], { encoding:'utf8', timeout:45000, maxBuffer:8*1024*1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || 'Chrome exited with ' + result.status);
  const dom = result.stdout || '';
  const state = dom.match(/data-gr38-state="([^"]*)"/)?.[1] || 'not reported';
  if (!dom.includes('data-gr38-result="passed"')) throw new Error('GAL RUSH 3.8.0 offline browser test failed. State: ' + state + '\\n' + (result.stderr || ''));
  console.log('GAL RUSH 3.8.0 offline browser test passed: minimal menu, all three modes, four difficulties and mobile board size. ' + state);
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}
