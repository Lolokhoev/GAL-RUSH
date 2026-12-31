(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const money = n => new Intl.NumberFormat('ru-RU').format(n);
  let root = null, screen = null;

  const freeReward = tier => tier % 5 === 0
    ? 'Ускоритель XP ×1,5 · 3 матча'
    : '+' + money(tier === 30 ? 1000 : 80 + tier * 20) + ' GC';
  const premiumReward = tier => '+' + money(tier === 30 ? 2500 : 180 + tier * 35) + ' GC';

  const css = `
    #grV2 .gr31-entry,#galRushWebApp .gr31-entry{width:100%;display:flex;align-items:center;gap:12px;padding:13px 15px;border:1px solid #d6e3f7;border-radius:19px;background:linear-gradient(112deg,#172e58,#2659a6 70%,#3979d4);color:#fff;text-align:left;box-shadow:0 10px 24px #1f4d9022}
    #grV2 .gr31-entry-icon,#galRushWebApp .gr31-entry-icon{width:40px;height:40px;display:grid;place-items:center;flex:none;border-radius:13px;background:#ffffff20;font-size:21px}
    #grV2 .gr31-entry-copy,#galRushWebApp .gr31-entry-copy{flex:1;min-width:0}#grV2 .gr31-entry-copy b,#galRushWebApp .gr31-entry-copy b{display:block;font-size:13px;font-weight:950}#grV2 .gr31-entry-copy small,#galRushWebApp .gr31-entry-copy small{display:block;margin-top:4px;color:#d9e8ff;font-size:9px;line-height:1.35}#grV2 .gr31-entry-arrow,#galRushWebApp .gr31-entry-arrow{font-size:23px}
    #gr31-season-modal{position:fixed;inset:0;z-index:21000;display:none;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;background:#10213eb8;backdrop-filter:blur(8px);font-family:inherit;color:#1c3049}
    #gr31-season-modal.open{display:flex}
    #gr31-season-modal .gr31-panel{width:min(720px,100%);height:min(900px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;border:1px solid #dbe5f1;border-radius:23px;background:#f6f8fc;box-shadow:0 24px 80px #06152f55}
    #gr31-season-modal .gr31-head{display:flex;align-items:center;gap:9px;padding:13px 14px;background:#fff;border-bottom:1px solid #e4eaf2}
    #gr31-season-modal .gr31-head-copy{flex:1;min-width:0}#gr31-season-modal .gr31-head-copy b{display:block;font-size:14px;font-weight:1000}#gr31-season-modal .gr31-head-copy small{display:block;margin-top:3px;color:#8190a4;font-size:9px}
    #gr31-season-modal .gr31-close{width:36px;height:36px;border:0;border-radius:11px;background:#edf2f8;color:#314761;font-size:22px}
    #gr31-season-modal .gr31-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px;scrollbar-width:thin}
    #gr31-season-modal .gr31-hero{padding:15px;border-radius:18px;background:linear-gradient(120deg,#172e58,#2556a0 72%,#3777cd);color:#fff}
    #gr31-season-modal .gr31-kicker{font-size:8px;font-weight:1000;letter-spacing:1.5px;color:#b9d1f4}
    #gr31-season-modal .gr31-hero-row{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-top:7px}
    #gr31-season-modal .gr31-level{font-size:27px;font-weight:1000;line-height:1.05}#gr31-season-modal .gr31-level small{font-size:11px;color:#d4e5ff;font-weight:700}
    #gr31-season-modal .gr31-xp{font-size:10px;font-weight:850;color:#d4e5ff;text-align:right}
    #gr31-season-modal .gr31-bar{height:8px;margin-top:13px;border-radius:99px;background:#ffffff2e;overflow:hidden}#gr31-season-modal .gr31-bar i{display:block;height:100%;border-radius:99px;background:#ffdb78}
    #gr31-season-modal .gr31-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:9px}
    #gr31-season-modal .gr31-stat{padding:10px;border:1px solid #e3eaf3;border-radius:13px;background:#fff}#gr31-season-modal .gr31-stat small{display:block;color:#8392a6;font-size:8px;font-weight:900}#gr31-season-modal .gr31-stat b{display:block;margin-top:4px;color:#213a5a;font-size:15px}
    #gr31-season-modal .gr31-premium{margin-top:11px;padding:13px;border:1px solid #e9d8a6;border-radius:17px;background:linear-gradient(115deg,#fff9e8,#fffdf7)}
    #gr31-season-modal .gr31-premium-head{display:flex;align-items:center;gap:9px}#gr31-season-modal .gr31-crown{width:33px;height:33px;display:grid;place-items:center;border-radius:11px;background:#f7e8bb;color:#8f681b;font-size:18px}
    #gr31-season-modal .gr31-premium-head b{display:block;font-size:12px;color:#624a20}#gr31-season-modal .gr31-premium-head small{display:block;margin-top:3px;color:#9a8457;font-size:8px;line-height:1.4}
    #gr31-season-modal .gr31-products{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px}
    #gr31-season-modal .gr31-product{padding:9px;border:1px solid #eee2c3;border-radius:12px;background:#fff}#gr31-season-modal .gr31-product b{display:block;font-size:9px;color:#59451e}#gr31-season-modal .gr31-product small{display:block;margin-top:4px;min-height:24px;color:#98865f;font-size:8px;line-height:1.4}
    #gr31-season-modal .gr31-unavailable,#gr31-season-modal .gr31-buy{width:100%;min-height:30px;margin-top:7px;border:1px solid #e6ddc9;border-radius:9px;background:#f4f0e5;color:#8f805f;font-size:8px;font-weight:900}#gr31-season-modal .gr31-buy{border-color:#d5e2f5;background:#eaf1ff;color:#215eaf}#gr31-season-modal .gr31-buy:active{transform:translateY(1px)}
    #gr31-season-modal .gr31-explain{margin:8px 0 0;color:#96845c;font-size:8px;line-height:1.5}
    #gr31-season-modal .gr31-track-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:17px 2px 8px}#gr31-season-modal .gr31-track-head b{font-size:10px;font-weight:1000;letter-spacing:1px;color:#718198}#gr31-season-modal .gr31-track-head span{font-size:8px;color:#8a98ab}
    #gr31-season-modal .gr31-list{display:grid;gap:7px}
    #gr31-season-modal .gr31-tier{padding:10px;border:1px solid #e0e8f1;border-radius:15px;background:#fff}
    #gr31-season-modal .gr31-tier-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
    #gr31-season-modal .gr31-tier-top b{font-size:10px;color:#293d57}#gr31-season-modal .gr31-tier-status{font-size:7px;font-weight:950;letter-spacing:.5px;color:#8090a4}
    #gr31-season-modal .gr31-tier-status.ready{color:#16845c}#gr31-season-modal .gr31-tier-status.done{color:#2566bf}
    #gr31-season-modal .gr31-rewards{display:grid;grid-template-columns:1fr 1fr;gap:7px}
    #gr31-season-modal .gr31-reward{min-width:0;padding:9px;border:1px solid #e6edf5;border-radius:11px;background:#f8fafd}
    #gr31-season-modal .gr31-reward.premium{border-color:#f0e5c7;background:#fffaf0}
    #gr31-season-modal .gr31-reward small{display:block;font-size:7px;font-weight:1000;letter-spacing:1px;color:#8795a7}
    #gr31-season-modal .gr31-reward.premium small{color:#9a824d}
    #gr31-season-modal .gr31-reward strong{display:block;min-height:28px;margin-top:5px;font-size:9px;line-height:1.35;color:#29425e}
    #gr31-season-modal .gr31-reward.premium strong{color:#6e5727}
    #gr31-season-modal .gr31-claim{width:100%;min-height:29px;margin-top:6px;border:0;border-radius:8px;background:#2365cf;color:#fff;font-size:8px;font-weight:950}
    #gr31-season-modal .gr31-claim:disabled{background:#e8edf4;color:#8593a6}
    #gr31-season-modal .gr31-lock{width:100%;min-height:29px;margin-top:6px;border:1px solid #e8dfc8;border-radius:8px;background:#f5f0e4;color:#99865d;font-size:8px;font-weight:900}
    #gr31-season-modal .gr31-note{padding:10px 11px;margin-top:10px;border:1px solid #e1e9f2;border-radius:12px;background:#fff;color:#7c8ca1;font-size:8px;line-height:1.5}
    #gr31-season-modal .gr31-toast{position:sticky;bottom:0;margin:8px 0 0;padding:10px;border-radius:11px;background:#e8f7ef;color:#18734e;font-size:9px;font-weight:850}
    @media(max-width:420px){#gr31-season-modal{padding:0}#gr31-season-modal .gr31-panel{height:100%;border-radius:0}#gr31-season-modal .gr31-body{padding:9px}#gr31-season-modal .gr31-hero{padding:12px}#gr31-season-modal .gr31-level{font-size:24px}#gr31-season-modal .gr31-premium{padding:10px}#gr31-season-modal .gr31-tier{padding:8px}#gr31-season-modal .gr31-reward{padding:7px}}
    #gr31-season-modal .gr31-track-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:17px 2px 9px}
    #gr31-season-modal .gr31-track-title{min-width:0}
    #gr31-season-modal .gr31-track-title b{display:block;color:#718198;font-size:10px;font-weight:1000;letter-spacing:1px}
    #gr31-season-modal .gr31-track-title small{display:block;margin-top:3px;color:#8a98ab;font-size:8px}
    #gr31-season-modal .gr31-track-controls{display:flex;align-items:center;gap:6px;flex:none}
    #gr31-season-modal .gr31-track-count{min-width:42px;text-align:center;color:#5e718b;font-size:9px;font-weight:950;font-variant-numeric:tabular-nums}
    #gr31-season-modal .gr31-track-arrow{width:34px;height:34px;border:1px solid #dce5f0;border-radius:11px;background:linear-gradient(145deg,#fff,#edf3fb);color:#2866bd;font-size:20px;font-weight:900;box-shadow:0 4px 10px #173a6014}
    #gr31-season-modal .gr31-track-arrow:disabled{opacity:.35;box-shadow:none}
    #gr31-season-modal .gr31-list{display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;padding:3px 2px 13px;scroll-snap-type:x mandatory;scroll-padding:2px;overscroll-behavior-x:contain;touch-action:pan-x;scrollbar-width:thin;scrollbar-color:#9bb6d5 #e8eef6;-webkit-overflow-scrolling:touch}
    #gr31-season-modal .gr31-tier{flex:0 0 min(84%,300px);min-width:0;scroll-snap-align:start;scroll-snap-stop:always;padding:12px;border:1px solid #dce6f2;border-radius:17px;background:linear-gradient(155deg,#fff 0%,#f8fbff 65%,#eef4fb 100%);box-shadow:0 8px 18px #204a8010,inset 0 1px 1px #fff}
    #gr31-season-modal .gr31-tier-top{min-height:28px}
    #gr31-season-modal .gr31-tier-top b{font-size:12px}
    #gr31-season-modal .gr31-tier-status{font-size:8px}
    #gr31-season-modal .gr31-rewards{grid-template-columns:1fr 1fr;gap:8px}
    #gr31-season-modal .gr31-reward{min-height:114px;padding:10px;border-radius:13px;display:flex;flex-direction:column;align-items:stretch}
    #gr31-season-modal .gr31-reward strong{flex:1;min-height:32px;font-size:10px}
    #gr31-season-modal .gr31-claim,#gr31-season-modal .gr31-lock{min-height:34px;font-size:8px}
    #gr31-season-modal .gr31-tier:before{content:"";display:block;width:34px;height:4px;margin:0 auto 10px;border-radius:8px;background:linear-gradient(90deg,#9cc8ff,#3479d9);opacity:.8}
    #gr31-season-modal .gr31-list::-webkit-scrollbar{height:5px}
    #gr31-season-modal .gr31-list::-webkit-scrollbar-track{background:#e8eef6;border-radius:10px}
    #gr31-season-modal .gr31-list::-webkit-scrollbar-thumb{background:#9bb6d5;border-radius:10px}
    @media(max-width:420px){#gr31-season-modal .gr31-tier{flex-basis:86%;padding:10px}#gr31-season-modal .gr31-track-arrow{width:32px;height:32px}#gr31-season-modal .gr31-reward{min-height:106px;padding:8px}}

  `;

function escapePurchaseText(value){
 return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function purchaseButtonMarkup(productKey,defaultLabel){
 const base='<button class="gr31-buy" type="button" data-gr31-buy="'+productKey+'"';
 if(!window.GALRUSH_PLATFORM?.isYandexGames)return base+'>'+defaultLabel+'</button>';
 const api=window.GALRUSH_PURCHASES;
 if(api?.has?.(productKey))return '<button class="gr31-buy" type="button" disabled>КУПЛЕНО</button>';
 const product=api?.getProduct?.(productKey);
 if(!api?.isAvailable?.(productKey)||!product)return '<button class="gr31-buy" type="button" disabled>НЕ НАСТРОЕНО</button>';
 return base+'>КУПИТЬ · '+escapePurchaseText(product.price||'')+'</button>';
}

  function state() {
    try { return window.GALRUSH_SEASON_PASS_API?.getState?.() || null; }
    catch { return null; }
  }
  function insertEntry() {
    const modern = root?.id === 'galRushWebApp';
    const home = modern ? $('.gw-home', root) : $('.gr29-home', root);
    if (!home || home.querySelector('[data-gr31-open]')) return;
    const quick = modern ? $('.gw-home-actions', home) : $('.gr29-fast', home);
    if (!quick) return;
    const entry = document.createElement('button');
    entry.type = 'button'; entry.className = 'gr31-entry'; entry.dataset.gr31Open = '1';
    entry.innerHTML = '<span class="gr31-entry-icon">♛</span><span class="gr31-entry-copy"><b>СЕЗОННЫЙ ПРОПУСК · 30 УРОВНЕЙ</b><small>Бесплатные награды, ускорители XP и премиум-трек</small></span><span class="gr31-entry-arrow">›</span>';
    quick.insertAdjacentElement('afterend', entry);
  }
  function rewardMarkup(tier, s) {
    const unlocked = s.level >= tier;
    const claimed = s.claimedFree.includes(tier);
    const premiumOwned = !!window.GALRUSH_PURCHASES?.has?.('season_pass');
    const premiumClaimed = !!window.GALRUSH_COMPETITIVE?.premiumClaims?.().includes(tier);
    const status = claimed ? 'ПОЛУЧЕНО' : unlocked ? 'НАГРАДА ДОСТУПНА' : 'ЗАКРОЕТСЯ НА ' + (tier * 300) + ' XP';
    const statusClass = claimed ? 'done' : unlocked ? 'ready' : '';
    const freeAction = claimed ? '<button class="gr31-claim" disabled>ПОЛУЧЕНО</button>' : unlocked
      ? '<button class="gr31-claim" data-gr31-claim="' + tier + '">ЗАБРАТЬ</button>'
      : '<button class="gr31-claim" disabled>ЗАКРЫТО</button>';
    const premiumAction = premiumClaimed ? '<button class="gr31-lock" disabled>ПОЛУЧЕНО</button>'
      : !premiumOwned ? '<button class="gr31-lock" disabled>НУЖЕН ПРЕМИУМ-ПРОПУСК</button>'
      : unlocked ? '<button class="gr31-buy" data-gr31-premium-claim="' + tier + '">ЗАБРАТЬ</button>'
      : '<button class="gr31-lock" disabled>СНАЧАЛА ОТКРОЙ УРОВЕНЬ</button>';
    return '<article class="gr31-tier"><div class="gr31-tier-top"><b>УРОВЕНЬ ' + tier + '</b><span class="gr31-tier-status ' + statusClass + '">' + status + '</span></div>' +
      '<div class="gr31-rewards"><div class="gr31-reward"><small>БЕСПЛАТНО</small><strong>' + freeReward(tier) + '</strong>' + freeAction + '</div>' +
      '<div class="gr31-reward premium"><small>ПРЕМИУМ</small><strong>' + premiumReward(tier) + '</strong>' + premiumAction + '</div></div></article>';
  }
  function render() {
    const modal = $('#gr31-season-modal', root);
    if (!modal) return;
    const s = state();
    if (!s) return;
    const percent = s.level >= 30 ? 100 : Math.max(0, Math.min(100, (s.xpIntoLevel / 300) * 100));
    const progressLabel = s.level >= 30 ? 'СЕЗОН ПРОЙДЕН' : money(s.xpIntoLevel) + ' / 300 XP ДО СЛЕДУЮЩЕГО УРОВНЯ';
    const rows = Array.from({length:30}, (_, i) => rewardMarkup(i + 1, s)).join('');
    const isYandex = !!window.GALRUSH_PLATFORM?.isYandexGames;
    const premiumDescription = isYandex ? 'Дополнительная награда на каждом уровне. Оплата проводится через Яндекс Игры.' : 'Дополнительная награда на каждом уровне. Платный доступ пока не подключён.';
    const noAdsDescription = isYandex ? 'Убирает межматчевые объявления, которые вызывает игра. Стартовый блок Яндекс Игр и добровольное видео остаются.' : 'Постоянное отключение рекламы после согласования с площадкой.';
    const paymentExplanation = isYandex ? 'Покупки обрабатываются через платежную систему Яндекс Игр. Постоянные покупки восстанавливаются при запуске игры.' : 'Покупка открывается через защищённую страницу Stripe и выдаётся только после серверного подтверждения. В Android-версии Google Play потребуется отдельная интеграция Google Play Billing.';
    const adExplanation = isYandex ? 'Полноэкранная реклама вызывается через SDK Яндекс Игр между матчами. Добровольные видео доступны отдельно за игровую награду.' : 'Обычная реклама GameMonetize продолжает показываться.';
    modal.querySelector('.gr31-body').innerHTML =
      '<section class="gr31-hero"><div class="gr31-kicker">GAL RUSH · ПЕРВЫЙ СЕЗОН</div><div class="gr31-hero-row"><div class="gr31-level">' + s.level + '<small> / 30 уровней</small></div><div class="gr31-xp">' + money(s.xp) + ' / 9 000 XP</div></div><div class="gr31-bar"><i style="width:' + percent + '%"></i></div><div class="gr31-kicker" style="margin-top:7px">' + progressLabel + '</div></section>' +
      '<div class="gr31-stats"><div class="gr31-stat"><small>УСКОРИТЕЛИ XP</small><b>' + s.boostMatches + ' матчей</b></div><div class="gr31-stat"><small>ЗАБРАНО БЕСПЛАТНЫХ НАГРАД</small><b>' + s.claimedFree.length + ' / 30</b></div></div>' +
      '<section class="gr31-premium"><div class="gr31-premium-head"><span class="gr31-crown">♛</span><span><b>ПРЕМИУМ-ПРОПУСК</b><small>' + premiumDescription + '</small></span></div>' +
      '<div class="gr31-products"><article class="gr31-product"><b>ПРЕМИУМ-ПРОПУСК</b><small>Открывает весь премиум-трек этого сезона.</small>' + purchaseButtonMarkup('season_pass','КУПИТЬ ПРОПУСК') + '</article>' +
      '<article class="gr31-product"><b>БЕЗ РЕКЛАМЫ</b><small>' + noAdsDescription + '</small>' + purchaseButtonMarkup('no_ads','ОТКРЫТЬ ОПЛАТУ') + '</article></div>' +
      '<p class="gr31-explain">' + paymentExplanation + '</p></section>' +
      '<div class="gr31-track-toolbar"><div class="gr31-track-title"><b>ДОРОЖКА НАГРАД · ЛИСТАЙ ВБОК</b><small>Проведи пальцем вправо или влево, чтобы открыть уровни</small></div><div class="gr31-track-controls"><button type="button" class="gr31-track-arrow" data-gr31-track-prev aria-label="Предыдущий уровень">‹</button><span class="gr31-track-count" data-gr31-track-count>01 / 30</span><button type="button" class="gr31-track-arrow" data-gr31-track-next aria-label="Следующий уровень">›</button></div></div><div class="gr31-list" data-gr31-track>' + rows + '</div>' +
      '<div class="gr31-note">Прогресс первого сезона сохраняется на этом устройстве и включается в файл резервной копии профиля. Перенос между устройствами автоматически пока не работает. ' + adExplanation + '</div>';
    const track=$('[data-gr31-track]',modal.querySelector('.gr31-body'));
    if(track){track.addEventListener('scroll',updateTrackNav,{passive:true});const active=Math.max(0,Math.min(29,(Number(s.level)||1)-1));const card=track.querySelectorAll('.gr31-tier')[active];if(card)requestAnimationFrame(()=>{track.scrollLeft=Math.max(0,card.offsetLeft-track.offsetLeft);updateTrackNav()});}
    requestAnimationFrame(updateTrackNav);
  }
  function updateTrackNav(){
    const modal=$('#gr31-season-modal',root),track=$('[data-gr31-track]',modal);
    if(!track)return;
    const cards=[...track.querySelectorAll('.gr31-tier')];
    const count=$('[data-gr31-track-count]',modal),prev=$('[data-gr31-track-prev]',modal),next=$('[data-gr31-track-next]',modal);
    if(!cards.length)return;
    const first=cards.findIndex(card=>card.offsetLeft+card.offsetWidth>track.scrollLeft+track.clientLeft+4);
    const index=Math.max(0,first<0?cards.length-1:first);
    if(count)count.textContent=String(index+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
    if(prev)prev.disabled=track.scrollLeft<=3;
    if(next)next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;
  }
  function moveTrack(direction){
    const modal=$('#gr31-season-modal',root),track=$('[data-gr31-track]',modal);
    if(!track)return;
    const card=track.querySelector('.gr31-tier');
    const step=(card?.getBoundingClientRect().width||260)+10;
    const max=Math.max(0,track.scrollWidth-track.clientWidth);
    const target=Math.max(0,Math.min(max,track.scrollLeft+step*direction));
    track.scrollLeft=target;
    updateTrackNav();
  }
  function open() {
    const modal = $('#gr31-season-modal', root);
    if (!modal) return;
    render(); modal.classList.add('open');
    modal.querySelector('.gr31-body').scrollTop = 0;
  }
  function close() { $('#gr31-season-modal', root)?.classList.remove('open'); }
  function attach() {
    const hasModernExperience = !!document.querySelector('script[src*="gal-rush-web-experience.js"]');
    const modernRoot = document.querySelector('#galRushWebApp');
    if (hasModernExperience && !modernRoot) return false;
    root = modernRoot || $('#grV2');
    if (!root || root.dataset.gr31SeasonPassInstalled) return !!root;
    screen = root.id === 'galRushWebApp' ? root : $('#g2-screen', root);
    if (!screen) return false;
    const api = state();
    if (!api) return false;
    root.dataset.gr31SeasonPassInstalled = '1';
    const style = document.createElement('style'); style.id = 'gr31-season-pass-style'; style.textContent = css; document.head.appendChild(style);
    const modal = document.createElement('div'); modal.id = 'gr31-season-modal';
    modal.innerHTML = '<section class="gr31-panel" role="dialog" aria-modal="true" aria-label="Сезонный пропуск"><header class="gr31-head"><span class="gr31-crown">♛</span><span class="gr31-head-copy"><b>СЕЗОННЫЙ ПРОПУСК</b><small>30 уровней · бесплатные и премиум-награды</small></span><button type="button" class="gr31-close" data-gr31-close aria-label="Закрыть">×</button></header><main class="gr31-body"></main></section>';
    root.appendChild(modal);
    root.addEventListener('click', event => {
      if (event.target.closest('[data-gr31-open]')) { event.preventDefault(); open(); return; }
      if (event.target.closest('[data-gr31-close]') || event.target === modal) { close(); return; }
      if (event.target.closest('[data-gr31-track-prev]')) { moveTrack(-1); return; }
      if (event.target.closest('[data-gr31-track-next]')) { moveTrack(1); return; }
      const buy = event.target.closest('[data-gr31-buy]');
      if (buy) {
        event.preventDefault();
        if (buy.disabled) return;
        const key = buy.dataset.gr31Buy;
        const authenticated=!!window.GALRUSH_PURCHASES?.isAuthenticated?.()||!!window.GALRUSH_SOCIAL?.getAuthState?.().user;
        if(!authenticated&&window.GALRUSH_WEB_EXPERIENCE?.openAccount){
          close();
          window.GALRUSH_WEB_EXPERIENCE.openAccount('season');
          return;
        }
        const result = window.GALRUSH_PURCHASES?.purchase?.(key);
        if (window.GALRUSH_PLATFORM?.isYandexGames && result && typeof result.then === 'function') {
          buy.disabled = true;
          result.then(outcome => {
            const errors = {
              'authentication-required':'Войди в аккаунт GAL RUSH, чтобы покупка сохранилась.',
              'backend-unavailable':'Сервис сохранения покупок временно недоступен.',
              'purchase-verification-not-configured':'Проверка покупок ещё не настроена владельцем игры.',
              'invalid_purchase_signature':'Не удалось проверить подпись покупки.',
              'purchase_token_already_used':'Этот платёж уже привязан к другому аккаунту.',
              'already_owned':'Этот товар уже куплен на другом аккаунте.',
              'entitlement-not-confirmed':'Покупка прошла, но доступ пока не подтверждён сервером.',
              'product-not-configured':'Товар пока не добавлен в Консоль Яндекс Игр.'
            };
            const message = outcome?.ok ? 'Покупка успешно оформлена.' : (errors[outcome?.reason] || 'Покупка не завершена. Повтори попытку.');
            render();
            const body = modal.querySelector('.gr31-body');
            const oldToast = body.querySelector('.gr31-toast'); oldToast?.remove();
            const toast = document.createElement('div'); toast.className = 'gr31-toast'; toast.textContent = message;
            body.appendChild(toast);
          }).catch(() => setMessage('Не удалось завершить покупку. Попробуй ещё раз.', 'error'));
        }
        return;
      }
      const premiumClaim = event.target.closest('[data-gr31-premium-claim]');
      if (premiumClaim) {
        const result = window.GALRUSH_COMPETITIVE?.claimPremiumReward?.(Number(premiumClaim.dataset.gr31PremiumClaim));
        render();
        const body = modal.querySelector('.gr31-body');
        const old = body.querySelector('.gr31-toast'); old?.remove();
        const toast = document.createElement('div'); toast.className = 'gr31-toast';
        toast.textContent = result?.ok ? 'Премиум-награда добавлена: +' + money(result.coins) + ' GC.' : 'Премиум-награда пока недоступна.';
        body.appendChild(toast);
        return;
      }
      const claim = event.target.closest('[data-gr31-claim]');
      if (claim) {
        const result = window.GALRUSH_SEASON_PASS_API?.claimFreeReward?.(Number(claim.dataset.gr31Claim));
        render();
        const body = modal.querySelector('.gr31-body');
        const old = body.querySelector('.gr31-toast'); old?.remove();
        const toast = document.createElement('div'); toast.className = 'gr31-toast';
        toast.textContent = result?.ok ? 'Награда добавлена в твой профиль.' : result?.reason === 'already_claimed' ? 'Эта награда уже получена.' : 'Награда пока недоступна.';
        body.appendChild(toast);
      }
    });
    document.addEventListener('galrush:season-pass-updated', () => { if (modal.classList.contains('open')) render(); });
    document.addEventListener('galrush:entitlements-updated', () => { if (modal.classList.contains('open')) render(); });
    document.addEventListener('galrush:platform-ready', () => { if (modal.classList.contains('open')) render(); });
    const observer = new MutationObserver(insertEntry); observer.observe(screen, {childList:true,subtree:true});
    insertEntry();
    window.GALRUSH_SEASON_PASS_UI={open,close,render};
    window.GALRUSH_RELEASE = Object.assign({}, window.GALRUSH_RELEASE || {}, {features:[...(window.GALRUSH_RELEASE?.features || []),'season-pass-30-tiers','horizontal-swipe-season-track','free-reward-claims','premium-track-with-server-entitlement']});
    return true;
  }
  document.addEventListener('galrush:v2-ready', attach);
  document.addEventListener('galrush:season-pass-api-ready', attach);
  document.addEventListener('DOMContentLoaded', attach, {once:true});
  if (!attach()) {
    const watch = new MutationObserver(() => { if (attach()) watch.disconnect(); });
    watch.observe(document.documentElement, {childList:true,subtree:true});
  }
})();