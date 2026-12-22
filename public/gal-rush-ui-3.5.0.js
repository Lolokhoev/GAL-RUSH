(() => {
'use strict';
if(document.getElementById('gal-rush-ui-350'))return;
const style=document.createElement('style');style.id='gal-rush-ui-350';
style.textContent=String.raw`
:root{--gr-blue:#2869e8;--gr-ink:#172a43;--gr-muted:#75869d;--gr-line:#e4ebf4;--gr-panel:#fff;--gr-surface:#f5f8fc;--gr-green:#159b70;--gr-shadow:0 12px 30px rgba(27,58,100,.08)}
#grV2{color-scheme:light;--g29-blue:#2869e8;--g29-ink:#172a43;--g29-muted:#75869d;--g29-line:#e4ebf4;--g29-bg:#f5f8fc}
#grV2 .g2-app{background:#f5f8fc!important}
#grV2 .g2-nav{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:5px!important;padding:7px!important;border:1px solid #e6edf6!important;border-radius:20px!important;background:rgba(255,255,255,.94)!important;box-shadow:0 10px 28px rgba(31,67,118,.09)!important}
#grV2 .g2-nav button{min-width:0;min-height:54px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;padding:5px 2px!important;border-radius:14px!important;font-size:9px!important;font-weight:850!important;transition:background .2s ease,color .2s ease,transform .2s ease!important}
#grV2 .g2-nav button svg{width:19px;height:19px;display:block;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#grV2 .g2-nav button.active{background:#eaf1ff!important;color:#215fda!important;box-shadow:inset 0 0 0 1px #dce8ff!important}
#grV2 .g2-nav button:active{transform:scale(.96)}
#grV2 .gr29-home{gap:13px!important;padding:4px 0 16px!important}
#grV2 .gr29-progress,#grV2 .gr29-faq,#grV2 .gr29-links .gr29-link{border-color:var(--gr-line)!important;background:#fff!important;box-shadow:var(--gr-shadow)!important}
#grV2 .gr29-progress{border-radius:20px!important;animation:grRise .4s both}
#grV2 .gr29-fast{position:relative;overflow:hidden;min-height:88px!important;border-radius:23px!important;background:linear-gradient(115deg,#215fda 0%,#347cf1 68%,#64a4ff 100%)!important;box-shadow:0 14px 28px rgba(39,105,232,.23)!important;transition:transform .2s ease,box-shadow .2s ease!important;animation:grRise .42s .04s both}
#grV2 .gr29-fast:after{content:"";position:absolute;width:170px;height:170px;right:-60px;top:-95px;border-radius:50%;background:radial-gradient(circle,#ffffff28,transparent 70%);pointer-events:none}
#grV2 .gr29-fast:active,#grV2 .gr29-tile:active,#grV2 .gr29-link:active{transform:scale(.985)}
#grV2 .gr29-tiles{gap:11px!important}
#grV2 .gr29-tile{min-height:117px!important;border-radius:20px!important;box-shadow:0 10px 22px rgba(35,91,178,.14)!important;transition:transform .2s ease,filter .2s ease!important}
#grV2 .gr29-tile:nth-child(1){background:linear-gradient(145deg,#347df0,#225bcf)!important}
#grV2 .gr29-tile:nth-child(2){background:linear-gradient(145deg,#1d9a83,#137761)!important}
#grV2 .gr29-tile-ico{width:38px!important;height:38px!important;border:1px solid #ffffff30!important;border-radius:13px!important;background:#ffffff1f!important}
#grV2 .gr29-label{margin:4px 2px -2px!important;color:#6d7f98!important;font-size:9px!important;letter-spacing:1.25px!important}
#grV2 .gr29-links{gap:8px!important}
#grV2 .gr29-link{min-height:62px!important;border-radius:17px!important;box-shadow:0 6px 18px rgba(31,67,118,.055)!important;transition:transform .2s ease,border-color .2s ease!important}
#grV2 .gr29-link-ico{width:38px!important;height:38px!important;border-radius:13px!important;background:#edf3ff!important;color:#2869e8!important}
#grV2 .gr29-link-copy b{font-size:12px!important}
#grV2 .gr29-link-copy small{font-size:10px!important}
#grV2 .gr29-faq{padding:14px 15px!important;border-radius:17px!important}
#grV2 .gr29-faq b{font-size:12px!important}
#grV2 .gr29-faq p{font-size:10px!important}
#grV2 .gr29-social-row button{border-radius:14px!important;box-shadow:0 5px 14px rgba(31,67,118,.06)!important;transition:transform .18s ease!important}
#grV2 .gr29-notice-card{animation:grRise .22s ease both}
#grxHub{background:rgba(12,27,48,.42)!important;backdrop-filter:blur(14px)!important}
#grxHub .shell{color:var(--gr-ink)!important;background:linear-gradient(180deg,#fff,#f6f9fe)!important;border:1px solid #e3eaf4!important;border-radius:24px!important;box-shadow:0 28px 90px rgba(12,35,72,.25)!important;animation:grModalIn .28s cubic-bezier(.2,.8,.2,1) both}
#grxHub .head{padding:15px 16px!important;background:#fff!important;border-bottom:1px solid var(--gr-line)!important}
#grxHub .mark{width:40px!important;height:40px!important;border-radius:14px!important;background:linear-gradient(145deg,#337bf0,#1d5ed6)!important;color:#fff!important;box-shadow:0 7px 16px rgba(37,102,220,.2)}
#grxHub .title b{color:#1b304a!important;font-size:13px!important;letter-spacing:.8px!important}
#grxHub .title small{color:#8392a7!important;font-size:10px!important}
#grxHub .balance{border:1px solid #e0e9f7!important;background:#f0f5ff!important;color:#245fc9!important;border-radius:12px!important;padding:8px 10px!important}
#grxHub .close{background:#f4f7fb!important;border-color:#e4ebf4!important;color:#667890!important;border-radius:11px!important}
#grxHub .tabs{display:flex!important;overflow-x:auto!important;gap:6px!important;padding:9px 11px!important;background:#fff!important;border-bottom:1px solid var(--gr-line)!important}
#grxHub .tab{flex:1 0 auto!important;min-width:66px!important;padding:9px 10px!important;border:1px solid transparent!important;border-radius:12px!important;background:#f3f6fb!important;color:#6c7e96!important;font-size:9px!important;letter-spacing:.2px!important;transition:background .2s ease,color .2s ease,transform .2s ease!important}
#grxHub .tab.active{border-color:#dbe7ff!important;background:#eaf1ff!important;color:#245fc9!important;box-shadow:inset 0 0 0 1px #e3ecff!important}
#grxHub .content{padding:13px!important;background:linear-gradient(180deg,#f8faff,#f4f7fc)!important}
#grxHub .card{padding:13px!important;border:1px solid #e4ebf4!important;border-radius:17px!important;background:#fff!important;color:#1c3049!important;box-shadow:0 7px 20px rgba(27,58,100,.045)!important;animation:grRise .26s ease both}
#grxHub .card b{color:#1c3049!important;font-size:12px!important}
#grxHub .card p{color:#7789a0!important;font-size:10px!important;line-height:1.5!important}
#grxHub .value{color:#2567df!important;font-size:23px!important}
#grxHub .section{margin:9px 2px 10px!important;color:#6d7f98!important;font-size:9px!important;letter-spacing:1.2px!important}
#grxHub .btn{min-height:36px!important;border:1px solid #e0e8f3!important;border-radius:11px!important;background:#f6f8fc!important;color:#526781!important;font-size:9px!important;transition:transform .18s ease,background .18s ease!important}
#grxHub .btn.primary{border-color:#2869e8!important;background:linear-gradient(135deg,#347cf0,#245fd8)!important;color:white!important;box-shadow:0 7px 14px rgba(40,105,232,.16)!important}
#grxHub .btn:active,#grxHub .cat:active{transform:scale(.97)}
#grxHub .cats{gap:7px!important;padding:4px 0 10px!important}
#grxHub .cat{border:1px solid #e2eaf5!important;background:#fff!important;color:#71829a!important;border-radius:999px!important;padding:8px 12px!important}
#grxHub .cat.active{background:#eaf1ff!important;color:#245fc9!important;border-color:#cfe0ff!important}
#grxHub .item{border:1px solid #e4ebf4!important;border-radius:16px!important;background:#fff!important;padding:11px!important;box-shadow:0 5px 15px rgba(27,58,100,.04)!important;animation:grRise .24s ease both}
#grxHub .item-icon{width:42px!important;height:42px!important;border-radius:13px!important;background:linear-gradient(145deg,#eef4ff,#e6efff)!important;color:#2869e8!important}
#grxHub .item-copy b{color:#1c3049!important;font-size:11px!important}
#grxHub .item-copy p{color:#7889a0!important;font-size:9px!important}
#grxHub .item-copy small{color:#7a8aa0!important}
#grxHub .setting{min-height:56px!important;padding:11px 9px!important;border:1px solid #e5ecf5!important;border-radius:14px!important;background:#fff!important;margin:7px 0!important;box-shadow:0 4px 12px rgba(27,58,100,.035)!important}
#grxHub .setting-copy b{color:#233a55!important;font-size:11px!important}
#grxHub .setting-copy small{color:#8190a4!important;font-size:9px!important}
#grxHub .switch{width:44px!important;height:25px!important;accent-color:#2869e8!important}
#grxHub .select{min-height:38px;border:1px solid #e0e8f3;border-radius:11px;background:#f7f9fc;color:#243b58;padding:6px 10px;font:inherit;font-size:10px}
#grxHub .foot{background:#fff!important;border-top:1px solid var(--gr-line)!important;color:#8695a9!important;padding:10px!important}
#grsModal{background:rgba(12,27,48,.42)!important;backdrop-filter:blur(14px)!important}
#grsModal .panel{border:1px solid #e3eaf4!important;border-radius:23px!important;background:linear-gradient(180deg,#fff,#f6f9fe)!important;box-shadow:0 28px 90px rgba(12,35,72,.25)!important;animation:grModalIn .28s cubic-bezier(.2,.8,.2,1) both}
#grsModal .head{padding:14px 15px!important;background:#fff!important;border-bottom:1px solid #e7edf5!important}
#grsModal .tabs{display:flex!important;gap:6px!important;padding:9px 11px!important}
#grsModal .tab{flex:1;min-width:0;padding:10px 4px!important;border-radius:12px!important;background:#f2f6fb!important;color:#6e8098!important}
#grsModal .tab.active{background:#eaf1ff!important;color:#245fc9!important}
#grsModal .body{background:#f7f9fd!important}
#grsModal .card{border-radius:17px!important;border-color:#e4ebf4!important;background:#fff!important;box-shadow:0 7px 20px rgba(27,58,100,.045)!important;animation:grRise .25s ease both}
#grsModal .btn{min-height:36px!important;border-radius:11px!important;background:#f5f8fc!important;border-color:#e1e9f3!important}
#grsModal .btn.primary{background:linear-gradient(135deg,#347cf0,#245fd8)!important;color:#fff!important;border-color:#2869e8!important}
#grsModal input{min-height:40px!important;border-radius:11px!important;border-color:#dfe8f3!important}
#gr31-season-modal .gr31-panel,#gr32-modal .panel{border:1px solid #e3eaf4!important;border-radius:22px!important;box-shadow:0 28px 90px rgba(12,35,72,.24)!important;animation:grModalIn .28s cubic-bezier(.2,.8,.2,1) both}
#gr31-season-modal .gr31-head{background:#fff!important}
#gr31-season-modal .gr31-body{background:#f6f9fe!important}
.grx-coordinate-overlay{position:absolute;inset:0;z-index:15;display:grid;grid-template-columns:17px repeat(9,minmax(0,1fr));grid-template-rows:17px repeat(9,minmax(0,1fr));padding:3px;box-sizing:border-box;pointer-events:none;color:#18324f;font-size:9px;font-weight:900;text-shadow:0 1px 3px #fff,0 0 5px #fff;opacity:.76}
.grx-coordinate-top{grid-column:2/11;grid-row:1;display:grid;grid-template-columns:repeat(9,1fr);align-items:center;text-align:center}
.grx-coordinate-side{grid-column:1;grid-row:2/11;display:grid;grid-template-rows:repeat(9,1fr);align-items:center;text-align:center}
body.grx-compact-ui #grxHub .content{padding:8px!important}
body.grx-compact-ui #grxHub .card{padding:9px!important;border-radius:13px!important}
body.grx-compact-ui #grxHub .setting{min-height:45px!important;padding:7px!important;margin:5px 0!important}
body.grx-large-controls #grxHub .btn,body.grx-large-controls #grxHub .tab{min-height:44px!important;font-size:10px!important}
#grxToast{position:fixed;left:50%;bottom:calc(80px + env(safe-area-inset-bottom));z-index:2147483646;transform:translate(-50%,10px);opacity:0;pointer-events:none;max-width:calc(100vw - 32px);padding:11px 15px;border:1px solid #dfe8f3;border-radius:13px;background:#fff;color:#203650;box-shadow:0 12px 28px #10274622;font:800 11px/1.35 system-ui;transition:opacity .2s ease,transform .2s ease}
#grxToast.show{opacity:1;transform:translate(-50%,0)}
@keyframes grRise{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
@keyframes grModalIn{from{opacity:0;transform:translateY(12px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes grGlow{50%{box-shadow:0 0 0 5px #2b71e522,0 12px 26px #2b71e51a}}
@media(max-width:430px){#grxHub .shell{height:min(820px,100%);border-radius:20px!important}#grxHub .head{padding:11px!important}#grxHub .tabs{padding:7px 8px!important}#grxHub .content{padding:9px!important}#grsModal .panel{height:min(820px,100%);border-radius:20px!important}#grV2 .g2-nav button{font-size:8px!important;min-height:51px!important}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
body.grx-reduced-motion *,body.grx-reduced-motion *:before,body.grx-reduced-motion *:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}

#grV2 .gr29-account-shortcut{display:flex;align-items:center;gap:11px;width:100%;margin-top:12px;padding:13px;border:1px solid #e1e9f4;border-radius:17px;background:#fff;color:#203650;text-align:left;box-shadow:0 7px 20px #1c3d6810;transition:transform .18s ease,border-color .18s ease}
#grV2 .gr29-account-shortcut:active{transform:scale(.99)}
#grV2 .gr29-account-icon{width:39px;height:39px;display:grid;place-items:center;flex:none;border-radius:13px;background:#edf3ff;color:#2869e8;font-size:18px}
#grV2 .gr29-account-copy{flex:1;min-width:0}
#grV2 .gr29-account-copy b{display:block;color:#203650;font-size:12px}
#grV2 .gr29-account-copy small{display:block;margin-top:3px;color:#8594a8;font-size:9px}
#grV2 .gr29-account-arrow{color:#97a6b9;font-size:20px}

#grV2 .gr29-greeting{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:4px 2px 1px;animation:grRise .32s both}
#grV2 .gr29-greeting small{display:block;color:#6d83a0;font-size:8px;font-weight:950;letter-spacing:1.35px}
#grV2 .gr29-greeting h2{margin:5px 0 0;color:#1b304a;font-size:23px;line-height:1.08;letter-spacing:-.7px;font-weight:1000}
#grV2 .gr29-greeting p{margin:5px 0 0;color:#8796aa;font-size:10px}
#grV2 .gr29-live{display:inline-flex;align-items:center;gap:6px;flex:none;padding:7px 9px;border:1px solid #dcefe8;border-radius:999px;background:#eff9f5;color:#18885f;font-size:7px;font-weight:950;white-space:nowrap}
#grV2 .gr29-live i{width:6px;height:6px;border-radius:50%;background:#20b17b;box-shadow:0 0 0 4px #20b17b20}
#grV2 .gr29-tile-foot{font-size:7px;letter-spacing:1.1px;font-weight:950;color:#e5efff;opacity:.9}
#grV2 .gr29-coming{padding:13px 14px;border:1px dashed #dce5f1;border-radius:17px;background:#f9fbfe}
#grV2 .gr29-coming-head{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#7789a1;font-size:8px;font-weight:950;letter-spacing:1px}
#grV2 .gr29-coming-head i{font-style:normal;padding:5px 7px;border-radius:999px;background:#edf2f8;color:#8191a6;font-size:7px}
#grV2 .gr29-coming-list{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#grV2 .gr29-coming-list span{padding:7px 9px;border:1px solid #e6ecf4;border-radius:10px;background:#fff;color:#8997aa;font-size:8px}
#grxHub .club-hero{position:relative;overflow:hidden;padding:17px;border-radius:19px;background:linear-gradient(125deg,#215fda,#3982f2 70%,#7db7ff);color:#fff;box-shadow:0 14px 26px #2469df27}
#grxHub .club-hero:after{content:"";position:absolute;width:170px;height:170px;right:-60px;top:-85px;border-radius:50%;background:radial-gradient(circle,#ffffff3c,transparent 70%);pointer-events:none}
#grxHub .club-kicker{font-size:8px;font-weight:950;letter-spacing:1.4px;color:#dce9ff}
#grxHub .club-hero h2{margin:6px 0 4px;font-size:21px;line-height:1.1;font-weight:1000;letter-spacing:-.5px}
#grxHub .club-hero p{margin:0;color:#e5efff;font-size:10px;line-height:1.45}
#grxHub .club-badges{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
#grxHub .club-badges span{padding:6px 9px;border:1px solid #ffffff36;border-radius:999px;background:#ffffff20;color:#fff;font-size:8px;font-weight:900}
#grxHub .club-actions{display:grid;gap:7px}
#grxHub .club-action{display:flex;align-items:center;gap:10px;width:100%;min-height:57px;padding:9px 11px;border:1px solid #e4ebf4;border-radius:15px;background:#fff;color:#203650;text-align:left;box-shadow:0 5px 15px #1c3d6810;transition:transform .18s ease,border-color .18s ease}
#grxHub .club-action:active{transform:scale(.985)}
#grxHub .club-action-icon{width:37px;height:37px;display:grid;place-items:center;flex:none;border-radius:12px;font-size:17px;font-weight:950}
#grxHub .club-action-icon.blue{background:#edf3ff;color:#2869e8}
#grxHub .club-action-icon.purple{background:#f3efff;color:#8057ce}
#grxHub .club-action-icon.green{background:#eaf8f1;color:#168b63}
#grxHub .club-action-icon.amber{background:#fff5e7;color:#bd7a20}
#grxHub .club-action span:nth-child(2){flex:1;min-width:0}
#grxHub .club-action b{display:block;color:#203650;font-size:11px}
#grxHub .club-action small{display:block;margin-top:3px;color:#8594a8;font-size:9px}
#grxHub .club-action i{font-style:normal;color:#a0aec0;font-size:20px}
#grxHub .club-feature-row{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0}
#grxHub .club-feature-row .btn{flex:1}
#grxHub .club-footnote{margin:10px 2px 2px;color:#8594a8;font-size:8px;line-height:1.5}
#grxHub .club-store-hero{display:flex;align-items:center;justify-content:space-between;gap:9px;padding:13px;margin:2px 0 9px;border-radius:16px;background:#edf3ff;border:1px solid #dbe7fb}
#grxHub .club-store-hero b{display:block;color:#245fc9;font-size:10px;letter-spacing:.5px}
#grxHub .club-store-hero small{display:block;margin-top:4px;color:#7689a4;font-size:8px;line-height:1.35}
#grxHub .club-store-hero strong{flex:none;color:#245fc9;font-size:11px;white-space:nowrap}
#grxHub .store-filter{display:flex;gap:6px;margin:8px 0}
#grxHub .store-filter button{flex:1;min-height:34px;padding:7px;border:1px solid #e1e9f4;border-radius:11px;background:#fff;color:#75869d;font-size:9px;font-weight:850}
#grxHub .store-filter button.active{border-color:#cfe0ff;background:#eaf1ff;color:#245fc9}
#grxHub .store-filter b{margin-left:4px;color:inherit}
#grxHub .item-badge{display:inline-block;margin-top:5px;padding:4px 6px;border-radius:999px;font-size:7px;font-weight:950;letter-spacing:.5px}
#grxHub .item-badge.rare{background:#eef4ff;color:#3266bb}
#grxHub .item-badge.epic{background:#f5efff;color:#8755c5}
#grxHub .item-badge.legendary{background:#fff5e6;color:#ae7621}
#grxHub .empty-collection{text-align:center;padding:20px!important}
#grxHub .club-coming-soon{position:relative;margin-top:12px;padding:13px;border:1px dashed #dbe4f0;border-radius:15px;background:#f9fbfe}
#grxHub .club-coming-soon .coming-kicker{color:#8b9bb0;font-size:8px;font-weight:950;letter-spacing:1.1px}
#grxHub .club-coming-soon b{display:block;margin-top:6px;color:#526781;font-size:11px}
#grxHub .club-coming-soon p{margin:5px 0 0;color:#8796a9;font-size:9px;line-height:1.45}
#grxHub .club-coming-soon>span{position:absolute;right:11px;top:10px;padding:5px 7px;border-radius:999px;background:#edf2f8;color:#8493a8;font-size:7px;font-weight:950}
#grxHub .club-settings-hero{padding:13px;border-radius:16px;background:linear-gradient(125deg,#eef4ff,#f7faff);border:1px solid #dfe9fb}
#grxHub .club-settings-hero b{display:block;color:#245fc9;font-size:12px}
#grxHub .club-settings-hero p{margin:4px 0 0;color:#7789a1;font-size:9px;line-height:1.4}
#grxHub .select-setting{align-items:center}
#grxHub .select-setting .select{max-width:118px;flex:none}
`;
document.head.appendChild(style);
window.GALRUSH_UI={version:'3.5.0',ready:true};
})();