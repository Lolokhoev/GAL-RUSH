import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview',
  '--host', '127.0.0.1', '--port', '4176', '--strictPort'
], { stdio: 'ignore' });

const injected = `<script>
(() => {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const report = state => {
    document.documentElement.dataset.grCompetitiveE2e = state.passed ? 'passed' : 'failed';
    document.documentElement.dataset.grCompetitiveState = JSON.stringify(state);
  };
  window.addEventListener('load', async () => {
    try {
      await wait(2800);
      const root=document.getElementById('grV2');
      const api=window.GALRUSH_COMPETITIVE;
      if(!root||!api)throw new Error('Competitive module did not attach.');
      const entry=root.querySelector('[data-gr32-open]');
      if(!entry)throw new Error('Competition-center entry is missing.');
      entry.click();
      await wait(80);
      const modal=document.getElementById('gr32-modal');
      if(!modal?.classList.contains('open'))throw new Error('Competition center did not open.');
      if(modal.querySelectorAll('[data-puzzle-answer]').length!==3)throw new Error('Daily puzzle answers are missing.');
      const initial=api.getState();
      const wrong=modal.querySelector('[data-puzzle-answer="1"]');
      wrong.click();
      if(wrong.disabled!==true)throw new Error('A wrong attempt should be marked as used.');
      if([...modal.querySelectorAll('[data-puzzle-answer]')].filter(x=>!x.disabled).length<1)throw new Error('A wrong answer must allow a retry.');
      const correctIndex=modal.querySelector('[data-puzzle-answer].correct')?.dataset.puzzleAnswer;
      const puzzle=window.GALRUSH_COMPETITIVE;
      const answerIndex=modal.querySelector('[data-puzzle-answer]:not(:disabled)')?.dataset.puzzleAnswer;
      if(answerIndex===undefined)throw new Error('No retry answer remains.');
      modal.querySelector('[data-puzzle-answer="'+answerIndex+'"]').click();
      await wait(60);
      let afterPuzzle=api.getState();
      if(afterPuzzle.xp!==initial.xp+25)throw new Error('A correct daily puzzle must award 25 XP.');
      const style=modal.querySelector('#gr32-ai-style');
      if(!style) {
        modal.querySelector('[data-tab="stats"]').click();
        await wait(30);
      }
      const styleSelect=modal.querySelector('#gr32-ai-style');
      if(!styleSelect)throw new Error('AI personality selector is missing.');
      styleSelect.value='aggressive';
      styleSelect.dispatchEvent(new Event('change',{bubbles:true}));
      if(window.GALRUSH_AI_PERSONALITY!=='aggressive')throw new Error('AI personality was not saved.');
      api.recordAction({type:'move',owner:'you',to:{x:0,y:8}});
      api.recordAction({type:'wall',owner:'cpu',center:{x:3,y:4},orientation:'h'});
      api.recordResult({winner:'you',mode:'cpu',difficulty:'hard'});
      const state=api.getState();
      if(state.matches!==1||state.wins!==1||state.history.length!==1)throw new Error('Completed match was not added to local statistics.');
      const replay=api.getReplay(state.history[0].id);
      if(!replay||replay.actions.length!==2)throw new Error('Match action replay was not saved.');
      const blocked=api.claimPremiumReward(1);
      if(blocked.ok!==false)throw new Error('Premium reward must remain locked without a verified entitlement.');
      report({passed:true,entry:true,puzzleXp:afterPuzzle.xp,aiStyle:window.GALRUSH_AI_PERSONALITY,matchCount:state.matches,replayActions:replay.actions.length,premiumLocked:!blocked.ok});
    } catch(error) {
      report({passed:false,error:String(error&&error.stack||error)});
    }
  },{once:true});
})();
</script>`;

const indexPath = new URL('../dist/index.html', import.meta.url);
const e2ePath = new URL('../dist/__e2e-competitive.html', import.meta.url);
let html=readFileSync(indexPath,'utf8');
if(!html.includes('</head>')||!html.includes('</body>'))throw new Error('Built index is missing document boundaries.');
html=html.replace('</body>',injected+'\\n</body>');
writeFileSync(e2ePath,html);

async function waitForPreview() {
  for(let i=0;i<50;i++) {
    try { const r=await fetch('http://127.0.0.1:4176/__e2e-competitive.html');if(r.ok)return; } catch {}
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  throw new Error('Vite preview did not start.');
}
try {
  await waitForPreview();
  const chrome=process.env.CHROME_BIN||'google-chrome';
  const result=spawnSync(chrome,[
    '--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',
    '--virtual-time-budget=12000','--dump-dom','http://127.0.0.1:4176/__e2e-competitive.html'
  ],{encoding:'utf8',timeout:45000,maxBuffer:8*1024*1024});
  if(result.error)throw result.error;
  if(result.status!==0)throw new Error(result.stderr||'Headless Chrome failed.');
  const match=result.stdout.match(/data-gr-competitive-state="([^"]+)"/);
  if(!match)throw new Error('Chrome did not return competitive test result.');
  const state=JSON.parse(match[1].replaceAll('&quot;','"').replaceAll('&amp;','&'));
  if(!state.passed)throw new Error('Competitive browser test failed: '+JSON.stringify(state));
  console.log('GAL RUSH competitive browser test passed: '+JSON.stringify(state));
} finally {
  preview.kill('SIGTERM');
  try{unlinkSync(e2ePath);}catch{}
}
