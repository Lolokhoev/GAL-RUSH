import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4181','--strictPort'], {stdio:'ignore'});
const injected = `<script>
(() => {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const report = data => { document.documentElement.dataset.galrushInspect = JSON.stringify(data); };
  addEventListener('load', async () => {
    try {
      await wait(1800);
      const root = document.getElementById('grV2');
      const quick = root && root.querySelector('#g2-screen .gr29-fast');
      if (quick) quick.click();
      await wait(100);
      const start = document.querySelector('#gr36ModeModal [data-gr36-start="ai"]');
      if (start) start.click();
      await wait(300);
      const v2 = window.GALRUSH_V2_API;
      const ext = window.GALRUSH_EXTENSION_API;
      const ancestry = selector => {
        let node=document.querySelector(selector),items=[];
        while(node&&items.length<8){const r=node.getBoundingClientRect(),s=getComputedStyle(node);items.push({
          tag:node.tagName.toLowerCase(),id:node.id,cls:String(node.className&&(node.className.baseVal||node.className)||'').slice(0,100),
          x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),
          display:s.display,position:s.position,overflow:s.overflow,flex:s.flex
        });node=node.parentElement;}
        return items;
      };
      const ancestryReport={board:ancestry('#g2-board'),boardArea:ancestry('.g2-board-area'),boardWrap:ancestry('#boardWrap'),controls:ancestry('.g2-controls'),screen:ancestry('#g2-screen')};

      const screen=root&&root.querySelector('#g2-screen');
      const metric=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return{
        tag:el.tagName.toLowerCase(),id:el.id,cls:String(el.className&&(el.className.baseVal||el.className)||'').slice(0,100),
        x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(r.bottom),
        display:s.display,position:s.position,top:s.top,bottomCss:s.bottom,margin:s.margin,padding:s.padding,
        gap:s.gap,flex:s.flex,overflow:s.overflow,text:(el.innerText||el.textContent||'').trim().slice(0,90)
      }};
      const screenChildren=screen?[...screen.children].map(metric):[];
      const visibleNodes=screen?[...screen.querySelectorAll('*')].filter(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&(el.id||el.children.length===0)}).slice(0,100).map(metric):[];
      const layoutBoxes=['html','body','#grV2','#grV2 .g2-app','#g2-screen','#g2-board','#boardWrap','#g2-hint','#g2-modal'].map(sel=>{const el=document.querySelector(sel);return el?{selector:sel,...metric(el)}:null;}).filter(Boolean);
      const summarize = selector => Array.from(document.querySelectorAll(selector)).slice(0,30).map(el=>({
        id:el.id, cls:String(el.className && (el.className.baseVal || el.className) || '').slice(0,100),
        display:getComputedStyle(el).display, visibility:getComputedStyle(el).visibility,
        rect:{w:Math.round(el.getBoundingClientRect().width),h:Math.round(el.getBoundingClientRect().height)},
        text:(el.innerText||el.textContent||'').trim().slice(0,90)
      }));
      report({
        viewport:{innerWidth,innerHeight,clientWidth:document.documentElement.clientWidth,clientHeight:document.documentElement.clientHeight},
        layoutBoxes,screenChildren,visibleNodes,ancestryReport,
        v2Keys:v2?Object.keys(v2):null,
        v2State:typeof (v2 && v2.getState)==='function'?v2.getState():null,
        v2MatchState:typeof (v2 && v2.getMatchState)==='function'?v2.getMatchState():null,
        extKeys:ext?Object.keys(ext):null,
        extState:typeof (ext && ext.getMatchState)==='function'?ext.getMatchState():null,
        rootClass:root && root.className,
        setupClass:root && root.querySelector('#g2-modal') && root.querySelector('#g2-modal').className,
        modePickerExists:!!document.getElementById('gr36ModeModal'),
        visibleIds:summarize('#g2-screen, #g2-screen canvas, #g2-screen svg, #g2-screen [id], #boardWrap, #boardWrap canvas, #boardWrap svg'),
        rootText:(root && root.innerText || '').slice(0,1500)
      });
    } catch(e) { report({error:String(e && (e.stack||e))}); }
  },{once:true});
})();
</script>`;
const index = new URL('../dist/index.html',import.meta.url);
const test = new URL('../dist/__inspect-match.html',import.meta.url);
const html = readFileSync(index,'utf8');
if(!html.includes('</body>')) throw new Error('Missing </body>');
writeFileSync(test,html.replace('</body>',injected+'</body>'));
async function ready(){for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:4181/__inspect-match.html');if(r.ok)return}catch{}await new Promise(r=>setTimeout(r,200))}throw new Error('Preview did not start')}
try {
 await ready();
 const chrome=process.env.CHROME_BIN||'google-chrome';
 const r=spawnSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--no-default-browser-check','--window-size=412,915','--force-device-scale-factor=1','--virtual-time-budget=7000','--dump-dom','http://127.0.0.1:4181/__inspect-match.html'],{encoding:'utf8',timeout:45000,maxBuffer:8*1024*1024});
 if(r.error)throw r.error;if(r.status!==0)throw new Error(r.stderr||'Chrome failed');
 const m=(r.stdout||'').match(/data-galrush-inspect="([^"]*)"/);
 if(!m)throw new Error('Diagnostic state was not emitted.');
 const state=m[1].replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
 console.log('GAL RUSH match-start diagnostic: '+state);
} finally {preview.kill('SIGTERM');try{unlinkSync(test)}catch{}}
