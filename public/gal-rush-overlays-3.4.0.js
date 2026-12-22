(() => {
'use strict';
const ROOT='#grV2';
const MODALS=['#g2-modal','#grxHub','#gr32-modal','#grsModal'];
const watched=new WeakSet();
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
 return node.classList.contains('open')||node.getAttribute('aria-hidden')==='false';
}
let frame=0;
function promote(){
 frame=0;
 const root=document.querySelector(ROOT);
 if(!root)return false;
 const active=MODALS.map(sel=>document.querySelector(sel)).filter(isOpen);
 if(active.length){
   if(!root.classList.contains('gr-modal-host'))root.classList.add('gr-modal-host');
   for(const node of active){
     if(getComputedStyle(node).position==='static'&&node.style.getPropertyValue('position')!=='fixed')node.style.setProperty('position','fixed','important');
     if(node.style.getPropertyValue('z-index')!=='2147483600'||node.style.getPropertyPriority('z-index')!=='important')node.style.setProperty('z-index','2147483600','important');
     if(node.style.getPropertyValue('isolation')!=='isolate'||node.style.getPropertyPriority('isolation')!=='important')node.style.setProperty('isolation','isolate','important');
   }
   return true;
 }
 if(root.classList.contains('gr-modal-host'))root.classList.remove('gr-modal-host');
 return false;
}
function schedule(){if(frame)return;frame=requestAnimationFrame(promote)}
function watchModal(node){
 if(!node||watched.has(node))return;
 watched.add(node);
 const observer=new MutationObserver(schedule);
 observer.observe(node,{attributes:true,attributeFilter:['class','style','aria-hidden']});
}
function scan(root){
 for(const selector of MODALS)watchModal(root.querySelector(selector)||document.querySelector(selector));
 schedule();
}
function init(){
 if(document.getElementById('gr-overlays-340-style'))return;
 const style=document.createElement('style');style.id='gr-overlays-340-style';style.textContent=css;document.head.appendChild(style);
 let root=document.querySelector(ROOT);
 if(!root){
  const startup=new MutationObserver(()=>{
   root=document.querySelector(ROOT);
   if(root){startup.disconnect();attach(root)}
  });
  startup.observe(document.documentElement,{childList:true,subtree:true});
  return;
 }
 attach(root);
}
function attach(root){
 for(const selector of MODALS)watchModal(root.querySelector(selector)||document.querySelector(selector));
 const childObserver=new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1){
   if(node.matches?.(MODALS.join(',')))watchModal(node);
   for(const selector of MODALS)watchModal(node.querySelector?.(selector));
  }
  schedule();
 });
 childObserver.observe(root,{childList:true,subtree:true});
 childObserver.observe(document.body,{childList:true});
 document.addEventListener('click',schedule,true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')schedule()});
 window.GALRUSH_OVERLAYS={refresh:promote,version:'3.4.0'};
 promote();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();