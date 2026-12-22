(() => {
'use strict';
const ROOT='#grV2';
const MODALS=['#g2-modal','#grxHub','#gr32-modal','#grsModal'];
const css=[
'#grV2.gr-modal-host{position:relative!important;z-index:2147483500!important;isolation:isolate!important}',
'#grV2 #g2-modal{z-index:2147483600!important;isolation:isolate!important}',
'#grxHub,#gr32-modal,#grsModal{z-index:2147483600!important;isolation:isolate!important}',
'#grxHub .shell,#gr32-modal .panel,#grsModal .panel{position:relative;z-index:1}',
'#grsToast,#grxToast{z-index:2147483646!important}'
].join('\n');
function visible(node){
 if(!node)return false;
 const s=getComputedStyle(node);
 return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity||1)>0&&node.getClientRects().length>0;
}
function isOpen(node){
 if(!visible(node))return false;
 if(node.id==='g2-modal')return node.classList.contains('open')||node.getAttribute('aria-hidden')==='false';
 return node.classList.contains('open')||node.getAttribute('aria-hidden')==='false';
}
function promote(){
 const root=document.querySelector(ROOT);
 if(!root)return false;
 const active=MODALS.map(sel=>document.querySelector(sel)).filter(isOpen);
 if(active.length){
   root.classList.add('gr-modal-host');
   for(const node of active){
     if(getComputedStyle(node).position==='static'&&node.style.getPropertyValue('position')!=='fixed')node.style.setProperty('position','fixed','important');
     if(node.style.getPropertyValue('z-index')!=='2147483600'||node.style.getPropertyPriority('z-index')!=='important')node.style.setProperty('z-index','2147483600','important');
     if(node.style.getPropertyValue('isolation')!=='isolate'||node.style.getPropertyPriority('isolation')!=='important')node.style.setProperty('isolation','isolate','important');
   }
   return true;
 }
 root.classList.remove('gr-modal-host');
 return false;
}
function init(){
 if(document.getElementById('gr-overlays-340-style'))return;
 const style=document.createElement('style');style.id='gr-overlays-340-style';style.textContent=css;document.head.appendChild(style);
 let queued=false;
 const run=()=>{queued=false;promote()};
 const observer=new MutationObserver(()=>{
   if(queued)return;queued=true;queueMicrotask(run);
 });
 observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','aria-hidden']});
 document.addEventListener('click',()=>{queueMicrotask(promote)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setTimeout(promote,0)});
 window.GALRUSH_OVERLAYS={refresh:promote,version:'3.4.0'};
 promote();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();