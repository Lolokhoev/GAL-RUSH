(() => {
'use strict';

const $ = (id) => document.getElementById(id);
const style = document.createElement('style');
style.id = 'gr-stage2-style';
style.textContent = `
:root{
  color-scheme:light;
  --gm-bg:#f2f7f5;
  --gm-panel:#ffffff;
  --gm-border:#dce8e4;
  --gm-text:#17313a;
  --gm-muted:#647a7d;
  --gm-accent:#18a99c;
}
html,body{background:#edf4f1!important;color:#17313a!important}
body{background:linear-gradient(180deg,#f4f8f5 0%,#eaf2f1 100%)!important}
.app{background:#f6faf8!important;color:#17313a!important;border-color:#dbe8e3!important;box-shadow:0 12px 38px #1e3d3a12!important}
body[data-gr-theme] .app{background:#f6faf8!important;color:#17313a!important}
.player-card,.turn-line,.action-card,.wallet-hero,.econ-card,.level-card,.profile-stat,.achievement-item,.mission-row{
  background:#fff!important;border:1px solid #dce8e4!important;color:#17313a!important;box-shadow:0 5px 16px #27413b0b!important
}
.player-card.active{border-color:#18a99c!important;box-shadow:0 0 0 2px #18a99c20!important}
.turn-line{background:#e7f7f3!important;color:#15534d!important}
.action,.mini-btn,.top-btn,.icon-btn,.coin-pill,.mode-option,.shop-cat,.theme-item{
  background:#fff!important;border:1px solid #d7e5e0!important;color:#203a40!important;box-shadow:0 3px 10px #25443d0b!important
}
.action.primary,.econ-tab.active,.shop-cat.active{background:#18a99c!important;border-color:#18a99c!important;color:#fff!important}
.board-wrap,#boardWrap{background:#fff!important;border:1px solid #dce8e4!important;border-radius:20px!important;box-shadow:0 12px 28px #203d3915!important}
canvas{filter:saturate(1.08) contrast(1.03)!important}
.modal{background:#18333c99!important;backdrop-filter:blur(7px)}
.modal-card{background:#fff!important;border:1px solid #dce8e4!important;color:#17313a!important;box-shadow:0 24px 70px #12313a24!important}
.modal-card p,.modal-card small,.modal-card label{color:#60777a!important}
#grMainMenu{
  color-scheme:light!important;color:#17313a!important;
  background:linear-gradient(180deg,#f3f8f5 0%,#eaf2f0 100%)!important;
}
#grMainMenu .top{border-color:#d7e4df!important}
#grMainMenu .brand-mark{background:#18a99c!important;border:1px solid #18a99c!important;color:#fff!important;box-shadow:0 6px 16px #18a99c30!important}
#grMainMenu .brand b{color:#18343b!important}
#grMainMenu .brand small{color:#718582!important}
#grMainMenu .balance{background:#fff!important;border:1px solid #d7e5df!important;color:#1c4547!important;box-shadow:0 3px 10px #2849400a!important}
#grMainMenu .eyebrow,#grMainMenu .quick-title{color:#4b7772!important}
#grMainMenu .hero{background:#fff!important;border:1px solid #dce9e3!important;box-shadow:0 10px 24px #2044380c!important}
#grMainMenu .hero:after{border-color:#18a99c22!important;box-shadow:0 0 0 20px #18a99c0c,0 0 0 42px #18a99c08!important}
#grMainMenu .hero h1{color:#18363c!important}
#grMainMenu .hero p{color:#647b7a!important}
#grMainMenu .primary-cta{background:#18a99c!important;border:1px solid #18a99c!important;color:#fff!important;box-shadow:0 7px 16px #18a99c26!important}
#grMainMenu .primary-cta:active{transform:translateY(1px)}
#grMainMenu .quick,#grMainMenu .mode-card,#grMainMenu .difficulty,#grMainMenu .shop-card,#grMainMenu .stat{
  background:#fff!important;border:1px solid #dce8e4!important;color:#17313a!important;box-shadow:0 4px 14px #24473d08!important
}
#grMainMenu .quick .ico,#grMainMenu .mode-icon,#grMainMenu .shop-symbol{
  background:#e9f7f3!important;border:1px solid #d0eae2!important;color:#168f84!important
}
#grMainMenu .quick b,#grMainMenu .mode-copy b,#grMainMenu .shop-card b,#grMainMenu .stat b{color:#17363b!important}
#grMainMenu .quick small,#grMainMenu .mode-copy small,#grMainMenu .shop-card small,#grMainMenu .stat small,#grMainMenu .stat p{color:#68807c!important}
#grMainMenu .mode-card.selected{background:#eef9f5!important;border-color:#18a99c!important;box-shadow:inset 0 0 0 1px #18a99c22!important}
#grMainMenu .check{color:#139b8d!important}
#grMainMenu .difficulty label{color:#47716b!important}
#grMainMenu select{background:#f8fbf9!important;border:1px solid #d4e4dd!important;color:#17313a!important}
#grMainMenu .note{color:#6b817e!important}
#grMainMenu .view-head h2{color:#18363c!important}
#grMainMenu .view-head small,#grMainMenu .footer{color:#748985!important}
#grMainMenu .back{background:#fff!important;border:1px solid #d6e5df!important;color:#1d5550!important}
#grMainMenu .resume{background:#edf8f4!important;border:1px solid #b9ded2!important;color:#17675d!important}
#grMainMenu .stat{box-shadow:0 4px 14px #24473d08!important}
#grMainMenu .hero-board{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;width:min(100%,250px);margin:16px 0 2px;padding:8px;border:1px solid #d9eae3;border-radius:13px;background:#f4faf7}
#grMainMenu .hero-board i{display:block;aspect-ratio:1;border-radius:5px;background:#e6f0ec;border:1px solid #dbe8e2}
#grMainMenu .hero-board i.player{background:#18a99c;border-color:#18a99c;box-shadow:0 2px 6px #18a99c55}
#grMainMenu .hero-board i.finish{background:#f2be63;border-color:#e9b151}
#grMainMenu .hero-board i.barrier{background:#527b83;border-color:#527b83}
#grMenuButton{width:38px!important;height:38px!important;border-radius:12px!important;background:#18a99c!important;border:1px solid #18a99c!important;color:#fff!important;font-size:17px!important;box-shadow:0 5px 13px #18a99c30!important}
#grxHub{background:#18333c99!important;color:#17313a!important}
#grxHub .shell{background:#fff!important;border:1px solid #dce8e4!important;box-shadow:0 20px 60px #12313a22!important}
#grxHub .head,#grxHub .tabs,#grxHub .foot{border-color:#e0eae5!important}
#grxHub .balance,#grxHub .card,#grxHub .item,#grxHub .setting{background:#f8fbf9!important;border-color:#dce8e4!important;color:#17313a!important}
#grxHub .title b,#grxHub .card strong,#grxHub .item-copy b,#grxHub .setting-copy b{color:#17313a!important}
#grxHub .title small,#grxHub .card p,#grxHub .item-copy p,#grxHub .setting-copy small,#grxHub .foot{color:#687d79!important}
#grxHub .tab,#grxHub .cat,#grxHub .btn,#grxHub .close{background:#f4f8f6!important;border-color:#dce8e4!important;color:#254148!important}
#grxHub .tab.active,#grxHub .cat.active,#grxHub .btn.primary{background:#18a99c!important;border-color:#18a99c!important;color:#fff!important}
#grxHub .item-icon,#grxHub .mark{background:#e9f7f3!important;color:#168f84!important;border-color:#d0eae2!important}
body.gr-match-active #modeBtn,
body.gr-match-active #soundBtn,
body.gr-match-active #walletButton,
body.gr-match-active #profileButton,
body.gr-match-active #helpBtn,
body.gr-match-active #grxOpen,
body.gr-match-active #coinBalance,
body.gr-match-active #walletBalance,
body.gr-match-active .coin-pill,
body.gr-match-active #difficulty,
body.gr-match-active label[for="difficulty"]{display:none!important}
body.gr-match-active #grMenuButton{display:grid!important}
body.gr-match-active .app{max-width:760px!important;margin:0 auto!important;padding:clamp(8px,2.4vw,16px)!important}
body.gr-match-active #boardWrap,body.gr-match-active .board-wrap{max-width:100%!important;margin:10px auto!important}
body.gr-match-active .player-card{border-radius:14px!important}
body.gr-match-active .action{border-radius:12px!important}
body.gr-match-active .modal-card{border-radius:20px!important}
@media(max-width:600px){
  #grMainMenu{padding-left:12px!important;padding-right:12px!important}
  #grMainMenu .body{padding-top:12px!important}
  #grMainMenu .hero{padding:18px 16px!important;border-radius:18px!important}
  #grMainMenu .quick{padding:12px 10px!important}
  body.gr-match-active .app{padding:7px!important}
  body.gr-match-active #boardWrap,body.gr-match-active .board-wrap{border-radius:15px!important}
}
@media(max-height:720px){
  #grMainMenu .top{padding-top:6px!important;padding-bottom:9px!important}
  #grMainMenu .body{padding-top:9px!important}
  #grMainMenu .hero{padding-top:13px!important;padding-bottom:13px!important}
  #grMainMenu .hero h1{font-size:clamp(23px,5.5vw,31px)!important}
}
`;
style.textContent += `
#grMainMenu .quick.daily{background:#e8f4ec!important;border-color:#a2c6af!important}
#grMainMenu .quick.daily .ico{background:#d2ebdb!important;color:#285d45!important}
#grMainMenu .quick-title{margin-top:18px!important}
#grMainMenu .hero-board{border-color:#d6e5dc!important;box-shadow:0 12px 24px rgba(48,86,67,.08)!important}
#grMainMenu .hero-board i.finish{animation:grFinishGlow 2.8s ease-in-out infinite}
@keyframes grFinishGlow{0%,100%{box-shadow:0 0 0 0 rgba(87,158,121,.10)}50%{box-shadow:0 0 0 7px rgba(87,158,121,.18)}}
@media(prefers-reduced-motion:reduce){#grMainMenu .hero-board i.finish{animation:none!important}}
`;
document.head.appendChild(style);

function setMatchActive(active){
  document.body.classList.toggle('gr-match-active',!!active);
}
document.addEventListener('click',(event)=>{
  const target=event.target;
  if(target.closest('#grMenuButton')){
    setMatchActive(false);
    return;
  }
  if(target.closest('#grMenuBody [data-action="start"]')){
    window.setTimeout(()=>setMatchActive(true),420);
    return;
  }
  if(target.closest('#grMenuBody [data-action="resume"]')){
    window.setTimeout(()=>setMatchActive(true),40);
    return;
  }
  if(target.closest('.mode-option[data-mode]')){
    window.setTimeout(()=>{
      if(!document.body.classList.contains('gr-menu-open'))setMatchActive(true);
    },60);
  }
});
const menuButton=$('grMenuButton');
if(menuButton){menuButton.textContent='Ⅱ';menuButton.title='Пауза и главное меню';menuButton.setAttribute('aria-label','Пауза и главное меню');}
document.body.classList.remove('gr-match-active');
})();
