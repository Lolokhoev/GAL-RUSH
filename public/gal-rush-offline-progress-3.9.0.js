(() => {
  'use strict';
  if (!window.GALRUSH_OFFLINE_BUILD || window.GALRUSH_OFFLINE_PROGRESS) return;

  const STORAGE_KEY = 'galrush_offline_progress_390';
  const emptyStats = () => ({
    matches: 0,
    xp: 0,
    dailyCompleted: 0,
    dailyCurrentStreak: 0,
    dailyBestStreak: 0,
    dailyLastCompletedDate: null,
    dailyCompletedDates: [],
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
      for (const key of ['matches','xp','dailyCompleted','dailyCurrentStreak','dailyBestStreak','aiMatches','aiWins','aiLosses','expertWins','localMatches','practiceSessions','localPlayerOneWins','currentStreak','bestStreak']) {
        base[key] = integer(raw[key]);
      }
      for (const level of Object.keys(base.difficulties)) {
        const saved = raw.difficulties && raw.difficulties[level] || {};
        base.difficulties[level] = { played: integer(saved.played), wins: integer(saved.wins) };
      }
      base.unlocked = Array.isArray(raw.unlocked) ? raw.unlocked.filter(id => typeof id === 'string').slice(0, 20) : [];
      base.dailyLastCompletedDate = typeof raw.dailyLastCompletedDate === 'string' ? raw.dailyLastCompletedDate : null;
      base.dailyCompletedDates = Array.isArray(raw.dailyCompletedDates) ? raw.dailyCompletedDates.filter(value => typeof value === 'string' && /^\\d{4}-\\d{2}-\\d{2}$/.test(value)).slice(-90) : [];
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
    { id: 'ten_matches', title: 'Ветеран', description: 'Заверши десять партий.', icon: 'Ⅹ' },
    { id: 'three_wins', title: 'На подъёме', description: 'Одержи три победы над ИИ.', icon: 'Ⅲ' },
    { id: 'twenty_five', title: 'Постоянство', description: 'Заверши 25 партий.', icon: '25' },
    { id: 'daily_first', title: 'Первое испытание', description: 'Пройди испытание дня.', icon: '☼' },
    { id: 'daily_three', title: 'Без пропусков', description: 'Пройди три ежедневных испытания.', icon: '3D' },
    { id: 'daily_seven', title: 'Неделя тактики', description: 'Пройди семь ежедневных испытаний.', icon: '7D' },
    { id: 'xp_1000', title: 'Опытный стратег', description: 'Набери 1000 очков опыта.', icon: 'XP' }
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
      ['ten_matches', stats.matches >= 10],
      ['three_wins', stats.aiWins >= 3],
      ['twenty_five', stats.matches >= 25],
      ['daily_first', stats.dailyCompleted >= 1],
      ['daily_three', stats.dailyCompleted >= 3],
      ['daily_seven', stats.dailyCompleted >= 7],
      ['xp_1000', stats.xp >= 1000]
    ];
    const unlocked = new Set(stats.unlocked);
    for (const [id, condition] of rules) if (condition) unlocked.add(id);
    stats.unlocked = [...unlocked];
  };
  const getAchievements = () => achievementDefinitions.map(item => ({
    ...item,
    unlocked: stats.unlocked.includes(item.id)
  }));
  const rankForXP = xp => {
    const ranks = [
      { title: 'Новичок', min: 0, next: 250 },
      { title: 'Боец', min: 250, next: 650 },
      { title: 'Тактик', min: 650, next: 1200 },
      { title: 'Стратег', min: 1200, next: 2000 },
      { title: 'Мастер', min: 2000, next: 3200 },
      { title: 'Гроссмейстер', min: 3200, next: 5000 },
      { title: 'Легенда', min: 5000, next: 5000 }
    ];
    let current = ranks[0];
    for (const rank of ranks) if (xp >= rank.min) current = rank;
    return { title: current.title, min: current.min, next: current.next, progress: current.next > current.min ? Math.min(100, Math.round((xp-current.min)/(current.next-current.min)*100)) : 100 };
  };
  const getSummary = () => ({
    matches: stats.matches,
    xp: stats.xp,
    rank: rankForXP(stats.xp),
    dailyCompleted: stats.dailyCompleted,
    dailyCurrentStreak: stats.dailyCurrentStreak,
    dailyCompletedDates: [...stats.dailyCompletedDates],
    dailyBestStreak: stats.dailyBestStreak,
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
    let xpEarned = result.mode === 'local' ? 35 : result.endless === true ? 15 : result.winner === 'you' ? 100 : 25;
    if (result.mode === 'cpu' && result.endless !== true) {
      const bonus = { easy: 0, normal: 20, hard: 45, expert: 75 };
      if (result.winner === 'you') xpEarned += bonus[result.difficulty] || 20;
    }
    const daily = window.GALRUSH_DAILY_CHALLENGE?.getToday?.();
    const isDailyResult = !!(daily && result.challengeId === daily.id && result.mode === 'cpu' && result.endless !== true && result.difficulty === daily.difficulty);
    if (isDailyResult) {
      const today = daily.date;
      if (result.winner === 'you' && !stats.dailyCompletedDates.includes(today)) {
        const previous = new Date(today + 'T12:00:00');
        previous.setDate(previous.getDate() - 1);
        const previousDate = previous.getFullYear() + '-' + String(previous.getMonth()+1).padStart(2,'0') + '-' + String(previous.getDate()).padStart(2,'0');
        stats.dailyCurrentStreak = stats.dailyLastCompletedDate === previousDate ? stats.dailyCurrentStreak + 1 : 1;
        stats.dailyBestStreak = Math.max(stats.dailyBestStreak, stats.dailyCurrentStreak);
        stats.dailyCompleted += 1;
        stats.dailyCompletedDates = [...stats.dailyCompletedDates, today].slice(-90);
        stats.dailyLastCompletedDate = today;
        xpEarned += 150;
      } else if (result.winner === 'cpu' && !stats.dailyCompletedDates.includes(today)) {
        stats.dailyCurrentStreak = 0;
      }
    }
    stats.xp += xpEarned;
    window.GALRUSH_DAILY_CHALLENGE?.clearActive?.();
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
    window.dispatchEvent(new CustomEvent('galrush:progress-updated', { detail: { ...summary, xpEarned } }));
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
    '#grOfflineProgressPanel .grp-rank{margin:0 0 17px;padding:15px;border:1px solid #dce8f8;border-radius:17px;background:linear-gradient(120deg,#edf4ff,#fff)}',
    '#grOfflineProgressPanel .grp-rank-top{display:flex;align-items:center;justify-content:space-between;gap:12px}',
    '#grOfflineProgressPanel .grp-rank-top strong{color:#1e5fc8;font-size:18px;font-weight:1000}',
    '#grOfflineProgressPanel .grp-rank-top span{color:#6e829d;font-size:11px;font-weight:900}',
    '#grOfflineProgressPanel .grp-xp-track{height:8px;margin-top:12px;overflow:hidden;border-radius:99px;background:#dce7f5}',
    '#grOfflineProgressPanel .grp-xp-track i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#2c73e6,#67a5ff)}',
    '#grOfflineProgressPanel .grp-rank small{display:block;margin-top:7px;color:#8291a6;font-size:10px}',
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
        '<section class="grp-rank"><div class="grp-rank-top"><strong>Уровень: ' + summary.rank.title + '</strong><span>' + summary.xp + ' XP</span></div><div class="grp-xp-track"><i style="width:' + summary.rank.progress + '%"></i></div><small>' + (summary.rank.next > summary.xp ? (summary.rank.next - summary.xp) + ' XP до следующего звания' : 'Максимальное звание достигнуто') + '</small></section>' +
        '<div class="grp-grid">' +
          '<div class="grp-stat"><strong>' + summary.matches + '</strong><span>Завершено партий</span></div>' +
          '<div class="grp-stat"><strong>' + summary.aiWins + '</strong><span>Побед над ИИ</span></div>' +
          '<div class="grp-stat"><strong>' + summary.winRate + '%</strong><span>Процент побед против ИИ</span></div>' +
          '<div class="grp-stat"><strong>' + summary.bestStreak + '</strong><span>Лучшая серия побед</span></div>' +
          '<div class="grp-stat"><strong>' + summary.dailyCompleted + '</strong><span>Пройдено испытаний дня</span></div>' +
          '<div class="grp-stat"><strong>' + summary.dailyCurrentStreak + '</strong><span>Серия ежедневных испытаний</span></div>' +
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
    version: '4.0.0',
    recordResult,
    getSummary,
    getAchievements,
    open,
    close
  });
})();
