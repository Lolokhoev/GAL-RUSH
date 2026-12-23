(() => {
  'use strict';
  if (!window.GALRUSH_OFFLINE_BUILD || window.GALRUSH_OFFLINE_PROGRESS) return;

  const STORAGE_KEY = 'galrush_offline_progress_390';
  const emptyStats = () => ({
    matches: 0,
    aiMatches: 0,
    aiWins: 0,
    aiLosses: 0,
    expertWins: 0,
    localMatches: 0,
    practiceSessions: 0,
    localPlayerOneWins: 0,
    currentStreak: 0,
    bestStreak: 0,
    difficulties: {
      easy: { played: 0, wins: 0 },
      normal: { played: 0, wins: 0 },
      hard: { played: 0, wins: 0 },
      expert: { played: 0, wins: 0 }
    },
    unlocked: [],
    updatedAt: null
  });
  const integer = value => Math.max(0, Math.min(10000000, Math.floor(Number(value) || 0)));
  const readStats = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return emptyStats();
      const base = emptyStats();
      for (const key of ['matches','aiMatches','aiWins','aiLosses','expertWins','localMatches','practiceSessions','localPlayerOneWins','currentStreak','bestStreak']) {
        base[key] = integer(raw[key]);
      }
      for (const level of Object.keys(base.difficulties)) {
        const saved = raw.difficulties && raw.difficulties[level] || {};
        base.difficulties[level] = { played: integer(saved.played), wins: integer(saved.wins) };
      }
      base.unlocked = Array.isArray(raw.unlocked) ? raw.unlocked.filter(id => typeof id === 'string').slice(0, 20) : [];
      base.updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null;
      return base;
    } catch {
      return emptyStats();
    }
  };
  let stats = readStats();
  const achievementDefinitions = [
    { id: 'first_match', title: 'Первый шаг', description: 'Заверши первую партию.', icon: 'Ⅰ' },
    { id: 'first_win', title: 'Первая победа', description: 'Победи компьютер.', icon: '★' },
    { id: 'expert_win', title: 'Эксперт', description: 'Победи ИИ на экспертной сложности.', icon: '◆' },
    { id: 'five_wins', title: 'Серия побед', description: 'Одержи пять побед подряд над ИИ.', icon: 'Ⅴ' },
    { id: 'ten_matches', title: 'Ветеран', description: 'Заверши десять партий.', icon: 'Ⅹ' }
  ];
  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch {}
  };
  const evaluateAchievements = () => {
    const rules = [
      ['first_match', stats.matches >= 1],
      ['first_win', stats.aiWins >= 1],
      ['expert_win', stats.expertWins >= 1],
      ['five_wins', stats.bestStreak >= 5],
      ['ten_matches', stats.matches >= 10]
    ];
    const unlocked = new Set(stats.unlocked);
    for (const [id, condition] of rules) if (condition) unlocked.add(id);
    stats.unlocked = [...unlocked];
  };
  const getAchievements = () => achievementDefinitions.map(item => ({
    ...item,
    unlocked: stats.unlocked.includes(item.id)
  }));
  const getSummary = () => ({
    matches: stats.matches,
    aiMatches: stats.aiMatches,
    aiWins: stats.aiWins,
    aiLosses: stats.aiLosses,
    expertWins: stats.expertWins,
    localMatches: stats.localMatches,
    practiceSessions: stats.practiceSessions,
    localPlayerOneWins: stats.localPlayerOneWins,
    currentStreak: stats.currentStreak,
    bestStreak: stats.bestStreak,
    winRate: stats.aiMatches ? Math.round(stats.aiWins / stats.aiMatches * 100) : 0,
    unlockedAchievements: stats.unlocked.length,
    totalAchievements: achievementDefinitions.length
  });
  const recordResult = result => {
    if (!result || !['cpu', 'local'].includes(result.mode)) return getSummary();
    stats.matches += 1;
    if (result.mode === 'local') {
      stats.localMatches += 1;
      if (result.winner === 'you') stats.localPlayerOneWins += 1;
    } else if (result.endless === true) {
      stats.practiceSessions += 1;
    } else {
      stats.aiMatches += 1;
      const level = ['easy','normal','hard','expert'].includes(result.difficulty) ? result.difficulty : 'normal';
      stats.difficulties[level].played += 1;
      if (result.winner === 'you') {
        stats.aiWins += 1;
        stats.difficulties[level].wins += 1;
        stats.currentStreak += 1;
        stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
        if (level === 'expert') stats.expertWins += 1;
      } else if (result.winner === 'cpu') {
        stats.aiLosses += 1;
        stats.currentStreak = 0;
      }
    }
    stats.updatedAt = new Date().toISOString();
    evaluateAchievements();
    save();
    const summary = getSummary();
    window.dispatchEvent(new CustomEvent('galrush:progress-updated', { detail: summary }));
    return summary;
  };
  const style = document.createElement('style');
  style.id = 'galrush-offline-progress-style';
  style.textContent = [
    '#grOfflineProgressPanel{position:fixed;inset:0;z-index:2147483602;display:grid;place-items:center;padding:calc(16px + env(safe-area-inset-top)) 14px calc(16px + env(safe-area-inset-bottom));box-sizing:border-box;background:#061a35d9;backdrop-filter:blur(12px);font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#172c48}',
    '#grOfflineProgressPanel .grp-card{width:min(100%,520px);max-height:100%;overflow:auto;box-sizing:border-box;padding:22px;border:1px solid #ffffffa8;border-radius:24px;background:linear-gradient(180deg,#fff 0%,#f2f6fc 100%);box-shadow:0 24px 80px #00132f66}',
    '#grOfflineProgressPanel .grp-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:18px}',
    '#grOfflineProgressPanel h2{margin:0;font-size:23px;line-height:1.1;font-weight:950;letter-spacing:-.6px}',
    '#grOfflineProgressPanel .grp-sub{margin:6px 0 0;color:#7a8aa0;font-size:12px;line-height:1.4}',
    '#grOfflineProgressPanel .grp-close{width:38px;height:38px;flex:none;border:1px solid #dfe7f1;border-radius:12px;background:#fff;color:#48617e;font-size:22px;font-weight:700}',
    '#grOfflineProgressPanel .grp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}',
    '#grOfflineProgressPanel .grp-stat{padding:13px;border:1px solid #e2eaf4;border-radius:16px;background:#fff}',
    '#grOfflineProgressPanel .grp-stat strong{display:block;color:#1c5fca;font-size:25px;line-height:1;font-weight:1000;font-variant-numeric:tabular-nums}',
    '#grOfflineProgressPanel .grp-stat span{display:block;margin-top:7px;color:#75869d;font-size:11px;font-weight:800;line-height:1.35}',
    '#grOfflineProgressPanel .grp-section{margin:22px 0 10px;color:#71839b;font-size:10px;font-weight:950;letter-spacing:1.3px}',
    '#grOfflineProgressPanel .grp-achievements{display:grid;gap:8px}',
    '#grOfflineProgressPanel .grp-achievement{display:flex;align-items:center;gap:12px;padding:11px;border:1px solid #e3eaf3;border-radius:15px;background:#fff}',
    '#grOfflineProgressPanel .grp-achievement.locked{opacity:.62;background:#f8fafd}',
    '#grOfflineProgressPanel .grp-icon{display:grid;place-items:center;width:39px;height:39px;flex:none;border-radius:12px;background:#eaf2ff;color:#286bdd;font-size:19px;font-weight:1000}',
    '#grOfflineProgressPanel .grp-achievement.done .grp-icon{background:linear-gradient(145deg,#2c73e6,#174bb5);color:white;box-shadow:0 5px 14px #2568d52c}',
    '#grOfflineProgressPanel .grp-copy{flex:1;min-width:0}',
    '#grOfflineProgressPanel .grp-copy strong{display:block;color:#243b58;font-size:13px;font-weight:950}',
    '#grOfflineProgressPanel .grp-copy small{display:block;margin-top:3px;color:#8291a6;font-size:11px;line-height:1.35}',
    '#grOfflineProgressPanel .grp-state{color:#2c71d8;font-size:10px;font-weight:900;white-space:nowrap}',
    '#grOfflineProgressPanel .grp-foot{margin:15px 0 0;color:#91a0b2;font-size:10px;line-height:1.45;text-align:center}',
    '@media(max-width:360px){#grOfflineProgressPanel .grp-card{padding:17px;border-radius:20px}#grOfflineProgressPanel h2{font-size:21px}#grOfflineProgressPanel .grp-stat{padding:11px}#grOfflineProgressPanel .grp-stat strong{font-size:22px}}',
    '@media(prefers-reduced-motion:reduce){#grOfflineProgressPanel *{scroll-behavior:auto!important;animation:none!important;transition:none!important}}'
  ].join('\n');
  document.head.appendChild(style);

  let panel = null;
  const close = () => {
    if (!panel) return;
    panel.remove();
    panel = null;
    document.removeEventListener('keydown', onKeydown);
  };
  const onKeydown = event => { if (event.key === 'Escape') close(); };
  const open = () => {
    close();
    const summary = getSummary();
    const achievements = getAchievements();
    panel = document.createElement('section');
    panel.id = 'grOfflineProgressPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Мой прогресс');
    panel.innerHTML =
      '<div class="grp-card">' +
        '<header class="grp-head"><div><h2>Мой прогресс</h2><p class="grp-sub">Результаты сохраняются только на этом устройстве.</p></div><button class="grp-close" type="button" data-progress-close aria-label="Закрыть">×</button></header>' +
        '<div class="grp-grid">' +
          '<div class="grp-stat"><strong>' + summary.matches + '</strong><span>Завершено партий</span></div>' +
          '<div class="grp-stat"><strong>' + summary.aiWins + '</strong><span>Побед над ИИ</span></div>' +
          '<div class="grp-stat"><strong>' + summary.winRate + '%</strong><span>Процент побед против ИИ</span></div>' +
          '<div class="grp-stat"><strong>' + summary.bestStreak + '</strong><span>Лучшая серия побед</span></div>' +
          '<div class="grp-stat"><strong>' + summary.localMatches + '</strong><span>Локальных дуэлей</span></div>' +
          '<div class="grp-stat"><strong>' + summary.practiceSessions + '</strong><span>Тренировок</span></div>' +
        '</div>' +
        '<div class="grp-section">ДОСТИЖЕНИЯ · ' + summary.unlockedAchievements + ' ИЗ ' + summary.totalAchievements + '</div>' +
        '<div class="grp-achievements">' + achievements.map(item =>
          '<article class="grp-achievement ' + (item.unlocked ? 'done' : 'locked') + '">' +
            '<span class="grp-icon" aria-hidden="true">' + item.icon + '</span>' +
            '<span class="grp-copy"><strong>' + item.title + '</strong><small>' + item.description + '</small></span>' +
            '<span class="grp-state">' + (item.unlocked ? 'ОТКРЫТО' : 'ЗАКРЫТО') + '</span>' +
          '</article>'
        ).join('') + '</div>' +
        '<p class="grp-foot">GAL RUSH · ОФЛАЙН-ПРОГРЕСС · БЕЗ АККАУНТА И ИНТЕРНЕТА</p>' +
      '</div>';
    panel.addEventListener('click', event => {
      if (event.target === panel || event.target.closest('[data-progress-close]')) close();
    });
    document.body.appendChild(panel);
    document.addEventListener('keydown', onKeydown);
    panel.querySelector('[data-progress-close]')?.focus();
    return panel;
  };

  window.GALRUSH_OFFLINE_PROGRESS = Object.freeze({
    version: '3.9.0',
    recordResult,
    getSummary,
    getAchievements,
    open,
    close
  });
})();
