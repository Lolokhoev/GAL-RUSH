import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4174', '--strictPort'
], { stdio: 'ignore' });
const injected = `<script>
(() => {
  const errors = [];
  window.addEventListener('error', event => errors.push(String(event.message || event.error || 'window error')));
  window.addEventListener('unhandledrejection', event => errors.push(String(event.reason || 'unhandled rejection')));
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const click = selector => { const node = document.querySelector(selector); if (!node) throw new Error('Missing element: '+selector); node.click(); };
  const report = state => { document.documentElement.dataset.grE2eHomeState = JSON.stringify(state); document.documentElement.dataset.grE2eHome = state.passed ? 'passed' : 'failed'; };
  window.addEventListener('load', async () => {
    try {
      await wait(1400);
      const root = document.getElementById('grV2');
      if (document.getElementById('grMainMenu')) throw new Error('Obsolete dark menu overlay is still attached.');
      if (!root || !root.querySelector('.gr29-home')) throw new Error('GAL RUSH 2.9 home screen was not installed.');
      const nav = [...root.querySelectorAll('#g2-nav button')].map(button => button.textContent.trim());
      if (nav.length !== 4 || !nav[0].includes('Главная') || !nav[1].includes('Друзья') || !nav[2].includes('Клуб') || !nav[3].includes('Профиль')) throw new Error('Bottom navigation is not Home/Friends/Club/Profile: '+JSON.stringify(nav));
      const home = root.querySelector('#g2-screen');
      if (home.querySelector('[data-tab="quests"], [data-tab="inventory"], [data-tab="shop"], [data-act="settings"]')) throw new Error('Shop, quests, inventory or settings leaked into the home screen.');
      click('#g2-nav [data-grs-open-friends]'); await wait(100);
      const socialModal=document.getElementById('grsModal');
      if (!socialModal?.classList.contains('open') || !socialModal.textContent.includes('АККАУНТ GAL RUSH')) throw new Error('Friends tab did not open the social account panel.');
      socialModal.querySelector('[data-grs-close]')?.click(); await wait(100);
      click('#g2-nav [data-grx-open-club]'); await wait(120);
      const club=document.getElementById('grxHub');
      if(!club?.classList.contains('open')||!club.textContent.includes('Клуб игрока'))throw new Error('Club navigation did not open the Club dashboard.');
      click('#grxHub [data-tab="settings"]'); await wait(80);
      for(const key of ['sound','vibration','reducedMotion','highContrast','largeControls','compactUI','showCoordinates','confirmExit']) {
        if(!club.querySelector('[data-pref="'+key+'"]'))throw new Error('Club settings are missing '+key+'.');
      }
      const compact=club.querySelector('[data-pref="compactUI"]');
      compact.click();await wait(50);
      if(!document.body.classList.contains('grx-compact-ui'))throw new Error('Compact UI preference did not apply.');
      compact.click();await wait(50);
      if(document.body.classList.contains('grx-compact-ui'))throw new Error('Compact UI preference did not restore.');
      click('#grxHub [data-tab="store"]'); await wait(80);
      if(!club.querySelector('[data-store-filter="all"]')||!club.querySelector('[data-store-filter="owned"]'))throw new Error('Store collection filters are missing.');
      click('#grxClose');await wait(100);
      if(club.classList.contains('open'))throw new Error('Club did not close.');
      click('#g2-nav [data-tab="profile"]'); await wait(100);
      if (!home.textContent.includes('ТВОЙ ИГРОВОЙ ПРОФИЛЬ') || !home.querySelector('[data-tab="settings"]') || !home.querySelector('[data-tab="shop"]') || !home.querySelector('[data-tab="inventory"]') || !home.querySelector('[data-tab="quests"]')) throw new Error('Profile section is missing its store, settings, inventory or achievements links.');
      const accountEntry=home.querySelector('[data-grs-shortcut]');
      if(!accountEntry)throw new Error('Profile screen is missing its GAL RUSH account and username shortcut.');
      accountEntry.click();await wait(100);
      if(!socialModal?.classList.contains('open'))throw new Error('Account shortcut from profile did not open the social account panel.');
      socialModal.querySelector('[data-grs-close]')?.click();await wait(100);
      click('#g2-screen [data-tab="settings"]'); await wait(100);
      if (!home.textContent.includes('ПЕРСОНАЛИЗАЦИЯ') || !home.querySelector('[data-pref="sound"]') || !home.querySelector('[data-pref="vibration"]')) throw new Error('Settings destination does not show only game settings.');
      click('#g2-nav [data-tab="profile"]'); await wait(100);
      click('#g2-screen [data-tab="shop"]'); await wait(100);
      if (home.textContent.includes('Как получить GC?') || !home.textContent.includes('Собери свой стиль')) throw new Error('Shop contains content outside its purchase/catalog purpose.');
      click('#g2-nav [data-tab="home"]'); await wait(100);
      if (!home.querySelector('.gr29-home')) throw new Error('Home did not return after switching tabs.');
      click('#g2-screen .gr29-fast'); await wait(100);
      if (!root.querySelector('#g2-modal.open') || !root.querySelector('#g2-modal').textContent.includes('Матч против ИИ')) throw new Error('Quick game did not open match setup.');
      const state = {passed:errors.length===0,nav,homeCards:home.querySelectorAll('.gr29-link').length,header:root.querySelector('.gr29-brand')?.textContent.trim(),errors};
      report(state);
    } catch (error) {
      report({passed:false,error:String(error && error.stack || error),errors});
    }
  }, { once: true });
})();
</script>`;
const indexPath = new URL('../dist/index.html', import.meta.url);
const e2ePath = new URL('../dist/__e2e-home.html', import.meta.url);
const html = readFileSync(indexPath, 'utf8');
if (!html.includes('</body>')) throw new Error('Built index.html has no closing body tag.');
writeFileSync(e2ePath, html.replace('</body>', injected + '</body>'));
async function waitForPreview() {
  for (let i=0;i<50;i++) {
    try { const response=await fetch('http://127.0.0.1:4174/__e2e-home.html'); if(response.ok)return; } catch {}
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  throw new Error('Vite preview did not start.');
}
try {
  await waitForPreview();
  const chrome = process.env.CHROME_BIN || 'google-chrome';
  const result = spawnSync(chrome, [
    '--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking',
    '--no-first-run','--no-default-browser-check','--window-size=412,915','--force-device-scale-factor=1',
    '--virtual-time-budget=7000','--dump-dom','http://127.0.0.1:4174/__e2e-home.html'
  ], { encoding:'utf8',timeout:45000,maxBuffer:8*1024*1024 });
  if(result.error)throw result.error;
  if(result.status!==0)throw new Error(result.stderr||'Chrome exited with '+result.status);
  const dom=result.stdout||'';
  const state=dom.match(/data-gr-e2e-home-state="([^"]*)"/)?.[1]||'not reported';
  if(!dom.includes('data-gr-e2e-home="passed"'))throw new Error('Home-menu browser test failed. State: '+state+'\n'+(result.stderr||''));
  console.log('GAL RUSH 3.4.0 home, friends and profile account navigation browser test passed. '+state);
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}
