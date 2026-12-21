(() => {
'use strict';

const $ = id => document.getElementById(id);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0));
const safeText = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[char]));

const TOKENS = Object.freeze({
  bg: '#F5F8FD',
  grid: 'rgba(65,120,190,.06)',
  surface: '#FFFFFF',
  surfaceBlue: '#EAF2FF',
  surfaceLilac: '#F2EEFF',
  blue: '#246BDF',
  bluePressed: '#1958C5',
  ink: '#17263D',
  muted: '#74839A',
  border: '#E2EAF5',
  red: '#E95762',
  redSoft: '#FFF0F1',
  playerBlue: '#347CE5',
  blueSoft: '#EDF4FF',
  green: '#24A56A',
  amber: '#E7A63A',
  grey: '#A8B3C2',
  radiusSmall: '12px',
  radiusCard: '18px',
  radiusPanel: '24px',
  radiusPill: '999px',
  shadowCard: '0 8px 26px rgba(34,72,125,.075)',
  shadowFloat: '0 18px 48px rgba(24,56,102,.14)'
});
window.GALRUSH_DESIGN_TOKENS = TOKENS;

const css = [
':root{--grw-bg:'+TOKENS.bg+';--grw-grid:'+TOKENS.grid+';--grw-surface:'+TOKENS.surface+';--grw-blue:'+TOKENS.blue+';--grw-ink:'+TOKENS.ink+';--grw-muted:'+TOKENS.muted+';--grw-border:'+TOKENS.border+';--grw-radius-card:18px;--grw-radius-panel:24px;--grw-shadow-card:0 8px 26px rgba(34,72,125,.075);--grw-shadow-float:0 18px 48px rgba(24,56,102,.14)}',
'html,body{background:var(--grw-bg)!important;color:var(--grw-ink)!important;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important}',
'body:before{content:"";position:fixed;z-index:12000;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,#1d58ca,#4598f4,#7b8df0);pointer-events:none}',
'body:after{content:"";position:fixed;inset:4px 0 0;z-index:-1;pointer-events:none;background-image:linear-gradient(var(--grw-grid) 1px,transparent 1px),linear-gradient(90deg,var(--grw-grid) 1px,transparent 1px);background-size:22px 22px}',
'.app{background:linear-gradient(180deg,#f9fbff 0%,#f1f6fc 100%)!important;color:var(--grw-ink)!important;border-color:var(--grw-border)!important;box-shadow:0 12px 38px rgba(30,65,112,.07)!important}',
'.player-card,.turn-line,.action-card,.wallet-hero,.econ-card,.level-card,.profile-stat,.achievement-item,.mission-row{background:#fff!important;border:1px solid var(--grw-border)!important;color:var(--grw-ink)!important;box-shadow:var(--grw-shadow-card)!important;border-radius:16px!important}',
'.score .player-card:nth-child(1){background:linear-gradient(145deg,#fff,#fff1f2)!important;border-color:#f5c5ca!important}',
'.score .player-card:nth-child(2){background:linear-gradient(145deg,#fff,#edf4ff)!important;border-color:#bfd7fb!important}',
'.player-card.active{box-shadow:0 0 0 2px rgba(36,107,223,.15),var(--grw-shadow-card)!important;border-color:#8bb5f2!important}',
'.turn-line{background:linear-gradient(100deg,#18345f,#245aa5)!important;color:#fff!important;border:0!important;border-radius:999px!important;box-shadow:0 8px 22px rgba(32,84,157,.18)!important}',
'.action,.mini-btn,.top-btn,.icon-btn,.coin-pill,.mode-option,.shop-cat,.theme-item{background:#fff!important;border:1px solid var(--grw-border)!important;color:var(--grw-ink)!important;box-shadow:0 3px 10px rgba(40,76,125,.045)!important;border-radius:13px!important}',
'.action.primary,.econ-tab.active,.shop-cat.active{background:var(--grw-blue)!important;border-color:var(--grw-blue)!important;color:#fff!important;box-shadow:0 7px 16px rgba(36,107,223,.2)!important}',
'.board-wrap,#boardWrap{background:linear-gradient(145deg,#fff,#f1f6ff)!important;border:1px solid #d5e2f2!important;border-radius:24px!important;box-shadow:0 15px 34px rgba(34,72,125,.12)!important;padding:8px!important}',
'canvas{filter:saturate(1.02) contrast(1.02)!important}',
'#wallTools{background:#fff!important;border:1px solid var(--grw-border)!important;border-radius:18px!important;box-shadow:var(--grw-shadow-card)!important;padding:9px!important}',
'#wallTools button,#wallTools .action{border-radius:14px!important;min-height:44px!important;font-weight:850!important;box-shadow:0 3px 0 rgba(26,52,89,.06)!important}',
'#wallTools button[aria-pressed="true"],#wallTools button.active,#wallTools button.selected{background:#e8f1ff!important;border:1px solid #7eacf0!important;color:#1c5dc2!important;box-shadow:inset 0 0 0 1px rgba(36,107,223,.12),0 3px 0 rgba(36,107,223,.08)!important}',
'.timer,.clock,.score-counter,[data-timer],[data-count],.wall-count{font-variant-numeric:tabular-nums!important;font-feature-settings:"tnum" 1!important}',
'.modal{background:rgba(17,35,63,.38)!important;backdrop-filter:blur(13px)!important;-webkit-backdrop-filter:blur(13px)!important}',
'.modal-card{background:#fff!important;border:1px solid #e0e9f5!important;border-radius:24px!important;color:var(--grw-ink)!important;box-shadow:var(--grw-shadow-float)!important}',
'.modal-card p,.modal-card small,.modal-card label{color:var(--grw-muted)!important}',
'#grMainMenu{position:fixed!important;inset:0!important;z-index:10020!important;box-sizing:border-box!important;padding:calc(env(safe-area-inset-top) + 4px) 14px env(safe-area-inset-bottom)!important;background-color:var(--grw-bg)!important;background-image:linear-gradient(rgba(65,120,190,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(65,120,190,.055) 1px,transparent 1px)!important;background-size:22px 22px!important;color:var(--grw-ink)!important}',
'#grMainMenu .shell{width:min(580px,100%)!important}',
'#grMainMenu .top{display:grid!important;grid-template-columns:1fr minmax(0,1.4fr) 1fr!important;gap:8px!important;align-items:center!important;padding:13px 0 12px!important;border-bottom:1px solid #e3ebf5!important;background:rgba(248,251,255,.82)!important}',
'#grMainMenu .brand-mark{display:none!important}',
'#grMainMenu .brand{min-width:0!important;text-align:center!important;display:flex!important;flex-direction:column!important;align-items:center!important;gap:3px!important}',
'#grMainMenu .brand b{font-size:19px!important;letter-spacing:2.1px!important;font-weight:1000!important;color:#173b70!important}',
'#grMainMenu .brand small{font-size:8px!important;letter-spacing:2px!important;color:#8292a8!important}',
'#grMainMenu .balance{background:#fff!important;border:1px solid var(--grw-border)!important;border-radius:999px!important;color:#385474!important;padding:7px 9px!important;font-size:9px!important;box-shadow:0 3px 10px rgba(40,76,125,.05)!important}',
'#grMainMenu .body{padding:16px 1px 18px!important;overscroll-behavior:contain!important}',
'#grMainMenu .eyebrow{color:#7d8ca3!important;font-size:9px!important;letter-spacing:1.55px!important;font-weight:900!important}',
'#grMainMenu .hero,#grMainMenu .gr-rating-card{background:#fff!important;border:1px solid var(--grw-border)!important;border-radius:24px!important;box-shadow:var(--grw-shadow-card)!important;color:var(--grw-ink)!important}',
'#grMainMenu .hero h1{color:var(--grw-ink)!important;font-weight:950!important;letter-spacing:-1.2px!important}',
'#grMainMenu .hero p{color:var(--grw-muted)!important}',
'#grMainMenu .primary-cta{background:var(--grw-blue)!important;border:0!important;border-radius:16px!important;color:#fff!important;min-height:54px!important;box-shadow:0 8px 18px rgba(36,107,223,.2)!important;letter-spacing:.35px!important}',
'#grMainMenu .quick-title{color:#8695aa!important;letter-spacing:1.3px!important}',
'#grMainMenu .quick,#grMainMenu .shop-card,#grMainMenu .mode-card,#grMainMenu .stat,#grMainMenu .difficulty{background:#fff!important;border:1px solid var(--grw-border)!important;border-radius:17px!important;color:var(--grw-ink)!important;box-shadow:var(--grw-shadow-card)!important}',
'#grMainMenu .quick b,#grMainMenu .shop-card b,#grMainMenu .mode-copy b{color:var(--grw-ink)!important}',
'#grMainMenu .quick small,#grMainMenu .shop-card small,#grMainMenu .mode-copy small,#grMainMenu .stat p{color:var(--grw-muted)!important}',
'#grMainMenu .quick .ico,#grMainMenu .mode-icon,#grMainMenu .shop-symbol{background:var(--grw-surfaceBlue)!important;border:1px solid #d9e7fb!important;color:#2766c5!important;border-radius:13px!important}',
'#grMainMenu .mode-card.selected{background:#edf4ff!important;border-color:#72a3ef!important;box-shadow:inset 0 0 0 1px rgba(36,107,223,.12)!important}',
'#grMainMenu .check{color:var(--grw-blue)!important}',
'#grMainMenu .view-head h2{color:var(--grw-ink)!important;font-weight:900!important}',
'#grMainMenu .view-head small,#grMainMenu .note{color:var(--grw-muted)!important}',
'#grMainMenu .back{background:#fff!important;border:1px solid var(--grw-border)!important;border-radius:12px!important;color:#36516f!important}',
'#grMainMenu select{background:#fff!important;border:1px solid var(--grw-border)!important;border-radius:12px!important;color:var(--grw-ink)!important}',
'#grMainMenu .stat small{color:#8190a4!important}',
'#grMainMenu .stat b{color:var(--grw-ink)!important;font-variant-numeric:tabular-nums!important}',
'#grMainMenu .gr-bottom-nav{position:sticky!important;bottom:0!important;display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:7px!important;padding:8px 6px calc(8px + env(safe-area-inset-bottom))!important;background:rgba(255,255,255,.94)!important;border-top:1px solid var(--grw-border)!important;backdrop-filter:blur(16px)!important;-webkit-backdrop-filter:blur(16px)!important;box-shadow:0 -8px 22px rgba(34,72,125,.045)!important}',
'#grMainMenu .gr-bottom-nav button{min-height:49px!important;border-radius:15px!important;color:#8794a7!important;font-size:10px!important;font-weight:850!important}',
'#grMainMenu .gr-bottom-nav button span{font-size:19px!important}',
'#grMainMenu .gr-bottom-nav button.active{background:#eaf2ff!important;color:var(--grw-blue)!important}',
'#grMainMenu .gr-streak{margin:0!important;border:1px solid #f3dfb8!important;background:#fff8e9!important;color:#9c671b!important;border-radius:999px!important;font-variant-numeric:tabular-nums!important}',
'#grMainMenu .gr-streak.muted{background:#f1f4f8!important;border-color:#e4e9f0!important;color:#8996a8!important}',
'#grMainMenu .footer{color:#94a1b2!important}',
'#grxHub{background:rgba(17,35,63,.38)!important;backdrop-filter:blur(13px)!important;-webkit-backdrop-filter:blur(13px)!important}',
'#grxHub .shell{background:#fff!important;color:var(--grw-ink)!important;border:1px solid var(--grw-border)!important;border-radius:24px!important;box-shadow:var(--grw-shadow-float)!important}',
'#grxHub .head,#grxHub .tabs,#grxHub .foot{border-color:var(--grw-border)!important}',
'#grxHub .balance,#grxHub .card,#grxHub .item,#grxHub .setting{background:#fff!important;border-color:var(--grw-border)!important;color:var(--grw-ink)!important;border-radius:16px!important}',
'#grxHub .title b,#grxHub .card strong,#grxHub .item-copy b,#grxHub .setting-copy b{color:var(--grw-ink)!important}',
'#grxHub .title small,#grxHub .card p,#grxHub .item-copy p,#grxHub .setting-copy small,#grxHub .foot{color:var(--grw-muted)!important}',
'#grxHub .tab,#grxHub .cat,#grxHub .btn,#grxHub .close{background:#f7faff!important;border-color:var(--grw-border)!important;color:#385474!important;border-radius:13px!important}',
'#grxHub .tab.active,#grxHub .cat.active,#grxHub .btn.primary{background:var(--grw-blue)!important;border-color:var(--grw-blue)!important;color:#fff!important}',
'#grxHub .item-icon,#grxHub .mark{background:var(--grw-surfaceBlue)!important;color:var(--grw-blue)!important;border-color:#d8e6fa!important}',
'#grMatchSettings .panel,#grVictory .panel{border-radius:24px!important;border-color:var(--grw-border)!important;box-shadow:var(--grw-shadow-float)!important}',
'#grMatchSettings .action-btn,#grVictory .action-btn{background:var(--grw-blue)!important;border-radius:15px!important;letter-spacing:.2px!important;box-shadow:0 7px 16px rgba(36,107,223,.18)!important}',
'#grMatchSettings .action-btn.secondary,#grVictory .action-btn.secondary{background:#edf3fb!important;color:#385474!important;box-shadow:none!important}',
'#grMatchSettings .sound-toggle.on{background:var(--grw-blue)!important}',
'@media(max-width:390px){#grMainMenu{padding-left:10px!important;padding-right:10px!important}#grMainMenu .brand b{font-size:16px!important}#grMainMenu .balance{font-size:8px!important;padding:6px 7px!important}}',
'@media(prefers-reduced-motion:reduce){#grMainMenu *,#grwModal *,#grMatchSettings *,#grVictory *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
].join('\n');

const style = document.createElement('style');
style.id = 'gr-wallrush-design-2-5';
style.textContent = css;
document.head.appendChild(style);

let menuRoot = null;
let menuBody = null;
let modalRoot = null;
let activeHomeObserver = null;

function profileData() {
  const value = read('galrush_profile_v1', {});
  return value && typeof value === 'object' ? value : {};
}
function streakData() {
  return read('galrush_streak_v1', {count:0,lastPlayed:null,claimed:[]});
}
function openModal(title, icon, content) {
  if (modalRoot) modalRoot.remove();
  modalRoot = document.createElement('section');
  modalRoot.id = 'grwModal';
  modalRoot.setAttribute('role','dialog');
  modalRoot.setAttribute('aria-modal','true');
  modalRoot.setAttribute('aria-labelledby','grwModalTitle');
  modalRoot.innerHTML =
    '<div class="grw-backdrop" data-grw-close></div>' +
    '<div class="grw-dialog"><button class="grw-x" type="button" data-grw-close aria-label="Закрыть">×</button>' +
    '<div class="grw-modal-icon" aria-hidden="true">'+icon+'</div>' +
    '<h2 id="grwModalTitle">'+safeText(title)+'</h2>' +
    '<div class="grw-modal-content">'+content+'</div>' +
    '<button class="grw-modal-primary" type="button" data-grw-close>Понятно</button></div>';
  document.body.appendChild(modalRoot);
  modalRoot.addEventListener('click', event => {
    if (event.target.closest('[data-grw-close]')) {
      modalRoot.remove();
      modalRoot = null;
    }
  });
  const close = modalRoot.querySelector('[data-grw-close]');
  close?.focus();
}
function showStreak() {
  const streak = streakData();
  const count = clamp(streak.count,0,99999);
  const last = streak.lastPlayed || 'Пока нет';
  const tiers = [
    ['1–6 дней','#aeb9c8'],['7–29 дней','#6d9ce5'],['30–49 дней','#9a8be8'],
    ['50–99 дней','#45bda0'],['100–199 дней','#e5b34f'],['200–364 дня','#dd8c57'],['365+ дней','#d5a82f']
  ];
  const tierHTML = tiers.map(item =>
    '<div class="grw-tier"><i style="background:'+item[1]+'"></i><span>'+item[0]+'</span></div>'
  ).join('');
  openModal('Твоя серия','🔥',
    '<p class="grw-modal-lead">Играй хотя бы одну партию в день, чтобы продолжать серию.</p>' +
    '<div class="grw-streak-summary"><strong>'+count+'</strong><span>дней подряд</span></div>' +
    '<div class="grw-tier-grid">'+tierHTML+'</div>' +
    '<p class="grw-modal-note">Последняя отмеченная дата: '+safeText(last)+'. Серия и отметки хранятся на этом устройстве. Автоматическое восстановление и push-напоминания пока не подключены.</p>'
  );
}
function showLanguage() {
  const selected = read('galrush_language_v1','ru');
  openModal('Язык интерфейса','文',
    '<button class="grw-language-option '+(selected==='ru'?'selected':'')+'" data-grw-language="ru"><span>🇷🇺</span><b>Русский</b><i>'+(selected==='ru'?'Выбран':'')+'</i></button>' +
    '<div class="grw-language-option disabled"><span>🇬🇧</span><b>English</b><i>Позже</i></div>' +
    '<p class="grw-modal-note">Сейчас полностью доступен русский интерфейс. Переключение на другие языки добавим после перевода всех игровых экранов.</p>'
  );
  modalRoot?.addEventListener('click', event => {
    const button = event.target.closest('[data-grw-language]');
    if (!button) return;
    try { localStorage.setItem('galrush_language_v1',button.dataset.grwLanguage); } catch {}
    modalRoot?.remove();
    modalRoot = null;
  });
}
function prepareHeader() {
  if (!menuRoot) return;
  const top = menuRoot.querySelector('.top');
  if (!top || top.classList.contains('grw-top-ready')) return;
  const brand = top.querySelector('.brand');
  const balance = top.querySelector('.balance');
  const streak = $('grStreak');
  if (!brand) return;

  const left = document.createElement('button');
  left.className = 'grw-streak-control';
  left.type = 'button';
  left.setAttribute('aria-label','Открыть правила серии');
  left.addEventListener('click',showStreak);
  if (streak) left.appendChild(streak);
  else left.textContent = '🔥 0';

  const actions = document.createElement('div');
  actions.className = 'grw-header-actions';
  if (balance) actions.appendChild(balance);
  const lang = document.createElement('button');
  lang.id = 'grwLangButton';
  lang.type = 'button';
  lang.textContent = 'RU';
  lang.setAttribute('aria-label','Выбрать язык интерфейса');
  lang.addEventListener('click',showLanguage);
  actions.appendChild(lang);

  brand.querySelector('small')?.replaceChildren(document.createTextNode('THINK · PLAN · WIN'));
  top.replaceChildren(left,brand,actions);
  top.classList.add('grw-top-ready');
}

function renderHome() {
  if (!menuRoot || !menuBody) return;
  const p = profileData();
  const stats = p.stats || {};
  const wins = clamp(stats.wins,0,999999);
  const progress = Math.min(3,wins);
  const level = Math.max(1,Math.floor((Number(p.xp)||0)/250)+1);
  const nickname = safeText(p.name || 'Игрок');
  const avatar = safeText(p.avatar || '♟');
  const rating = Math.max(0,Number(p.rating)||500);

  menuBody.innerHTML =
    '<section class="grw-home">' +
      '<article class="grw-challenge">' +
        '<div class="grw-challenge-top"><span>ЗАДАНИЕ ПРОГРЕССА</span><span class="grw-challenge-status '+(progress===3?'done':'')+'">'+(progress===3?'ГОТОВО':'В ПРОЦЕССЕ')+'</span></div>' +
        '<b>Выиграй 3 партии</b>' +
        '<div class="grw-progress-track"><i style="width:'+(progress/3*100)+'%"></i></div>' +
        '<div class="grw-progress-meta"><span>'+progress+' из 3 побед</span><span>'+(progress===3?'Выполнено':'Локальный прогресс')+'</span></div>' +
      '</article>' +
      '<section class="grw-play-hero">' +
        '<div class="grw-hero-kicker">ТАКТИЧЕСКАЯ НАСТОЛЬНАЯ ИГРА</div>' +
        '<h1>Продумай ход.<br><em>Опережай соперника.</em></h1>' +
        '<p>Перестраивай маршрут, ставь преграды и первым доберись до финиша.</p>' +
        '<button class="grw-primary" type="button" data-action="play">БЫСТРАЯ ПАРТИЯ <span>→</span></button>' +
      '</section>' +
      '<div class="grw-section-label"><span>ВЫБЕРИ РЕЖИМ</span><small>СЛОЖНОСТЬ — ДО СТАРТА</small></div>' +
      '<div class="grw-mode-grid">' +
        '<button class="grw-mode-tile" type="button" data-action="play" data-grw-mode="cpu"><span class="grw-mode-icon cpu">♟</span><b>Против ИИ</b><small>Четыре уровня сложности</small><i>›</i></button>' +
        '<button class="grw-mode-tile lilac" type="button" data-action="play" data-grw-mode="local"><span class="grw-mode-icon local">♙</span><b>Два игрока</b><small>На одном устройстве</small><i>›</i></button>' +
      '</div>' +
      '<div class="grw-link-list">' +
        '<button type="button" data-action="shop"><span class="grw-link-icon">✦</span><span><b>Магазин и оформление</b><small>Темы, облики и эффекты</small></span><i>›</i></button>' +
        '<button type="button" data-action="guide"><span class="grw-link-icon">?</span><span><b>Как играть</b><small>Правила и управление</small></span><i>›</i></button>' +
      '</div>' +
      '<section class="grw-player-mini"><div class="grw-avatar">'+avatar+'</div><div class="grw-player-copy"><b>'+nickname+'</b><small>Уровень '+level+' · '+(Number(p.xp)||0)+' XP</small></div><div class="grw-player-rating"><b>'+rating+'</b><small>рейтинг</small></div></section>' +
      '<div class="grw-footer-links"><button type="button" data-action="rules">Помощь</button><a href="./privacy-policy.html" target="_blank" rel="noopener">Конфиденциальность</a></div>' +
      '<p class="grw-local-note">GAL RUSH · прогресс хранится на этом устройстве. Онлайн-подбор и глобальный рейтинг пока не активны.</p>' +
    '</section>';
  menuBody.scrollTop = 0;
  menuBody.dataset.grwHomeRendered = '1';
}

function ensureModalStyles() {
  if ($('grw-modal-style')) return;
  const modalStyle = document.createElement('style');
  modalStyle.id = 'grw-modal-style';
  modalStyle.textContent = [
    '#grwModal{position:fixed;inset:0;z-index:13000;display:grid;place-items:center;padding:20px;box-sizing:border-box}',
    '#grwModal .grw-backdrop{position:absolute;inset:0;background:rgba(17,35,63,.42);backdrop-filter:blur(13px);-webkit-backdrop-filter:blur(13px)}',
    '#grwModal .grw-dialog{position:relative;width:min(410px,100%);max-height:min(86dvh,720px);overflow:auto;padding:24px 20px 20px;box-sizing:border-box;border:1px solid #e0e9f5;border-radius:25px;background:#fff;color:#17263d;box-shadow:0 22px 64px rgba(24,56,102,.18);text-align:center}',
    '#grwModal .grw-x{position:absolute;top:12px;right:12px;width:34px;height:34px;border:0;border-radius:12px;background:#f0f4fa;color:#4e6480;font-size:22px}',
    '#grwModal .grw-modal-icon{width:62px;height:62px;display:grid;place-items:center;margin:0 auto 13px;border-radius:20px;background:#fff4db;color:#bd7a14;font-size:30px}',
    '#grwModal h2{margin:0;color:#17263d;font-size:22px;font-weight:950;letter-spacing:-.5px}',
    '#grwModal .grw-modal-content{margin-top:11px;text-align:left}',
    '#grwModal .grw-modal-lead{margin:0 0 12px;color:#526781;font-size:13px;line-height:1.5;text-align:center}',
    '#grwModal .grw-streak-summary{display:flex;align-items:baseline;justify-content:center;gap:8px;margin:12px auto;padding:15px;border-radius:17px;background:#fff8e9;color:#9b671b}',
    '#grwModal .grw-streak-summary strong{font-size:38px;font-weight:1000;font-variant-numeric:tabular-nums}',
    '#grwModal .grw-streak-summary span{font-size:12px;font-weight:800}',
    '#grwModal .grw-tier-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}',
    '#grwModal .grw-tier{display:flex;align-items:center;gap:8px;padding:9px;border:1px solid #e9edf3;border-radius:12px;color:#52647c;font-size:10px;font-weight:800}',
    '#grwModal .grw-tier i{width:10px;height:10px;border-radius:50%;box-shadow:0 1px 3px #0002}',
    '#grwModal .grw-modal-note{margin:12px 0 0;padding:10px 11px;border-radius:12px;background:#f4f7fb;color:#728198;font-size:10px;line-height:1.5}',
    '#grwModal .grw-modal-primary{width:100%;min-height:48px;margin-top:16px;border:0;border-radius:15px;background:#246bdf;color:#fff;font-size:12px;font-weight:900;box-shadow:0 7px 16px rgba(36,107,223,.2)}',
    '#grwModal .grw-language-option{width:100%;display:flex;align-items:center;gap:10px;padding:13px;margin:5px 0;border:1px solid #dfe8f3;border-radius:14px;background:#fff;color:#17263d;text-align:left}',
    '#grwModal .grw-language-option.selected{background:#edf4ff;border-color:#77a7ef}',
    '#grwModal .grw-language-option span{font-size:20px}',
    '#grwModal .grw-language-option b{flex:1;font-size:13px}',
    '#grwModal .grw-language-option i{font-size:10px;color:#246bdf;font-style:normal;font-weight:850}',
    '#grwModal .grw-language-option.disabled{opacity:.55}'
  ].join('\n');
  document.head.appendChild(modalStyle);
}

function enhanceVictory() {
  const actions = $('#grVictory')?.querySelector('.actions');
  if (!actions || actions.dataset.grwReady) return;
  const replay = $('#grPlayAgain');
  const menu = $('#grVictoryMenu');
  if (!replay || !menu) return;
  replay.textContent = 'РЕВАНШ';
  menu.textContent = 'В МЕНЮ';
  const repeat = document.createElement('button');
  repeat.className = 'action-btn secondary';
  repeat.type = 'button';
  repeat.textContent = 'ПОВТОРИТЬ ИГРУ';
  repeat.addEventListener('click',() => replay.click());
  const invite = document.createElement('button');
  invite.className = 'action-btn secondary';
  invite.type = 'button';
  invite.textContent = 'ПОЗВАТЬ ДРУГА';
  invite.addEventListener('click',() => {
    openModal('Приглашение','↗',
      '<p class="grw-modal-lead">Можно отправить ссылку на GAL RUSH.</p>' +
      '<p class="grw-modal-note">Совместная онлайн-партия и комнаты по коду ещё не подключены. Для игры вдвоём сейчас используй режим «Два игрока» на одном устройстве.</p>'
    );
  });
  actions.insertBefore(invite,menu);
  actions.insertBefore(repeat,menu);
  actions.dataset.grwReady = '1';
}

function bindQuickModes() {
  if (!menuRoot || menuRoot.dataset.grwBound) return;
  menuRoot.addEventListener('click', event => {
    const button = event.target.closest('[data-grw-mode]');
    if (!button) return;
    const mode = button.dataset.grwMode;
    const option = menuBody?.querySelector('[data-mode-choice="'+mode+'"]');
    if (option) option.click();
  });
  menuRoot.dataset.grwBound = '1';
}

function initialise() {
  menuRoot = $('grMainMenu');
  menuBody = $('grMenuBody');
  if (!menuRoot || !menuBody) return false;
  ensureModalStyles();
  prepareHeader();
  bindQuickModes();

  if (!activeHomeObserver) {
    activeHomeObserver = new MutationObserver(() => {
      if (!menuBody || !menuRoot?.classList.contains('open')) return;
      if (menuBody.querySelector('.hero') && !menuBody.querySelector('.grw-home')) {
        renderHome();
      }
    });
    activeHomeObserver.observe(menuBody,{childList:true});
  }
  if (menuRoot.classList.contains('open') && menuBody.querySelector('.hero') && !menuBody.querySelector('.grw-home')) {
    renderHome();
  }
  enhanceVictory();
  return true;
}

document.addEventListener('click', event => {
  if (event.target.closest('#grVictory')) enhanceVictory();
});
const boot = () => { initialise(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();
const observer = new MutationObserver(() => { initialise(); });
observer.observe(document.documentElement,{childList:true,subtree:true});

window.GALRUSH_WALLRUSH_UI = Object.freeze({
  tokens: TOKENS,
  showStreak,
  showLanguage,
  openModal
});
})();