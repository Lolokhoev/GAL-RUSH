(() => {
  'use strict';

  const VERSION = '3.2.0';
  const STORE_KEY = 'galrush_competitive_v1';
  const AI_KEY = 'galrush_ai_personality_v1';
  const PREMIUM_CLAIMS_KEY = 'galrush_premium_claims_v1';
  const $ = (selector, root=document) => root.querySelector(selector);
  const baseAdsEnabled = !!window.GALRUSH_ADS?.enabled;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
  const todayKey = () => new Date().toISOString().slice(0, 10);
  const weekKey = () => {
    const d = new Date();
    const day = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - day);
    return d.toISOString().slice(0, 10);
  };
  const defaultState = () => ({
    schema: 1, xp: 0, rating: 500, matches: 0, wins: 0, losses: 0,
    currentStreak: 0, bestStreak: 0, lastPlayed: null,
    dailyKey: todayKey(), daily: {played:0,wins:0,walls:0,puzzle:0,claimed:[]},
    weeklyKey: weekKey(), weekly: {played:0,wins:0,score:0},
    badges: [], history: [], active: null, puzzleDays: {}
  });
  const readState = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      const base = defaultState();
      if (!saved || typeof saved !== 'object') return base;
      const merged = {...base, ...saved};
      merged.daily = {...base.daily, ...(saved.daily || {})};
      merged.weekly = {...base.weekly, ...(saved.weekly || {})};
      merged.history = Array.isArray(saved.history) ? saved.history.slice(0,30) : [];
      merged.badges = Array.isArray(saved.badges) ? [...new Set(saved.badges)].slice(0,40) : [];
      merged.puzzleDays = saved.puzzleDays && typeof saved.puzzleDays === 'object' ? saved.puzzleDays : {};
      if (merged.dailyKey !== todayKey()) {
        merged.dailyKey = todayKey();
        merged.daily = {...base.daily};
      }
      if (merged.weeklyKey !== weekKey()) {
        merged.weeklyKey = weekKey();
        merged.weekly = {...base.weekly};
      }
      return merged;
    } catch { return defaultState(); }
  };
  let data = readState();
  const persist = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch {}
    document.dispatchEvent(new CustomEvent('galrush:competitive-updated'));
  };
  const puzzles = [
    {
      id:'jump-or-side', title:'Прыжок через соперника',
      scenario:'Фигуры стоят рядом по вертикали. Клетка сразу за соперником свободна, и барьер не мешает.',
      question:'Какой ход разрешён по правилам?',
      answers:['Перепрыгнуть через фигуру соперника','Поставить фигуру на соседнюю диагональ','Нельзя ходить в этом направлении'],
      correct:0,
      explain:'Если клетка сразу за соперником свободна, разрешён прыжок через его фигуру. Диагональный обход нужен, когда прыжок закрыт барьером.'
    },
    {
      id:'keep-path', title:'Не закрывай собственный путь',
      scenario:'Ты готовишься поставить барьер, который заметно задержит соперника.',
      question:'Что обязательно проверить перед установкой?',
      answers:['У обоих игроков остаётся хотя бы один путь к финишу','Барьер не касается края поля','У соперника должно остаться меньше барьеров'],
      correct:0,
      explain:'В Quoridor нельзя полностью перекрывать путь к финишу ни одному игроку. Сначала проверь достижимость финиша для обеих фигур.'
    },
    {
      id:'wall-value', title:'Цена барьера',
      scenario:'Соперник почти на финише. У тебя остался один барьер, но сам ты отстаёшь на два хода.',
      question:'Какой принцип полезнее всего применить?',
      answers:['Ставить барьер только если выигрыш времени компенсирует твой обход','Всегда ставить барьер рядом с соперником','Сохранить барьер до самого конца независимо от позиции'],
      correct:0,
      explain:'Барьер полезен, когда он реально увеличивает маршрут соперника сильнее, чем мешает твоему маршруту.'
    },
    {
      id:'blocked-jump', title:'Прыжок закрыт',
      scenario:'Соперник стоит прямо перед тобой, а клетка за ним закрыта барьером.',
      question:'Какой вариант движения нужно проверить?',
      answers:['Диагональные клетки сбоку от соперника','Любую клетку на две клетки вперёд','Нельзя двигаться, пока соперник не уйдёт'],
      correct:0,
      explain:'Когда прыжок невозможен из-за барьера, можно проверить свободные диагональные клетки по сторонам от фигуры соперника.'
    },
    {
      id:'shortest-path', title:'Сравни маршруты',
      scenario:'До финиша у тебя 5 ходов, у соперника 4. На поле есть свободный коридор.',
      question:'Какой план обычно сильнее?',
      answers:['Искать барьер, который увеличит путь соперника, сохранив свой короткий маршрут','Сразу потратить все барьеры','Отказаться от движения и ждать ошибки'],
      correct:0,
      explain:'Сравнивай кратчайшие пути обоих игроков. Хороший барьер увеличивает путь соперника, но оставляет твой маршрут коротким и открытым.'
    },
    {
      id:'save-walls', title:'Экономь ресурсы',
      scenario:'Ты впереди на два хода. Соперник ещё далеко, а барьеров осталось мало.',
      question:'Как лучше сохранить преимущество?',
      answers:['Продолжить кратчайший безопасный маршрут и не тратить барьер без причины','Ставить барьер каждый второй ход','Всегда идти по краю поля'],
      correct:0,
      explain:'Когда ты впереди, лишний барьер часто лишь удлиняет собственный путь. Сохраняй ресурс для реальной угрозы.'
    },
    {
      id:'route-check', title:'Проверка маршрута',
      scenario:'Один барьер может создать длинный обход для соперника.',
      question:'Какой анализ нужен до установки?',
      answers:['Проверить кратчайший путь обоих игроков после установки','Оценить только расстояние до соперника по прямой','Выбрать клетку с самым красивым рисунком'],
      correct:0,
      explain:'Расстояние по прямой не учитывает стены. Важен кратчайший допустимый путь по клеткам после установки барьера.'
    }
  ];
  const puzzleForToday = () => {
    const day = Math.floor(Date.parse(todayKey() + 'T00:00:00Z') / 86400000);
    return puzzles[((day % puzzles.length) + puzzles.length) % puzzles.length];
  };
  const ranks = [
    {name:'Бронза',min:0,icon:'Ⅰ'},
    {name:'Серебро',min:650,icon:'Ⅱ'},
    {name:'Золото',min:850,icon:'Ⅲ'},
    {name:'Платина',min:1100,icon:'Ⅳ'},
    {name:'Алмаз',min:1400,icon:'Ⅴ'},
    {name:'Мастер',min:1750,icon:'★'}
  ];
  const getRank = rating => [...ranks].reverse().find(rank => rating >= rank.min) || ranks[0];
  const addBadge = id => { if (!data.badges.includes(id)) data.badges.push(id); };
  function updateBadges() {
    if (data.matches >= 1) addBadge('first-match');
    if (data.wins >= 5) addBadge('five-wins');
    if (data.wins >= 20) addBadge('twenty-wins');
    if (data.currentStreak >= 3) addBadge('three-day-streak');
    if (Object.keys(data.puzzleDays).length >= 5) addBadge('five-puzzles');
  }
  function updateDailyProgress(key, amount=1) {
    if (key in data.daily) data.daily[key] = Math.max(0, Number(data.daily[key] || 0) + amount);
  }
  function updateWeeklyProgress(won) {
    data.weekly.played++;
    if (won) data.weekly.wins++;
    data.weekly.score += won ? 3 : 1;
  }
  function recordAction(action) {
    if (!action || !['move','wall'].includes(action.type)) return false;
    if (!data.active) {
      data.active = {
        id: 'm-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,7),
        startedAt: Date.now(), mode:'bot', difficulty:'normal', actions:[]
      };
    }
    const normalized = {
      type: action.type,
      owner: action.owner === 'cpu' ? 'cpu' : 'you',
      to: action.to && {x:Number(action.to.x),y:Number(action.to.y)},
      center: action.center && {x:Number(action.center.x),y:Number(action.center.y)},
      axis: action.orientation || action.axis || null,
      at: Date.now()
    };
    data.active.actions.push(normalized);
    if (data.active.actions.length > 120) data.active.actions.shift();
    if (normalized.type === 'wall' && normalized.owner === 'you') updateDailyProgress('walls');
    persist();
    return true;
  }
  function recordResult(result = {}) {
    const mode = result.mode === 'local' ? 'local' : 'bot';
    const won = result.winner === 'you';
    const ranked = result.endless !== true;
    const replay = data.active || {
      id:'m-' + Date.now().toString(36), startedAt:Date.now(), actions:[]
    };
    const now = Date.now();
    const item = {
      id: replay.id, mode, difficulty:String(result.difficulty || 'normal'),
      result:won?'win':'loss', moves:replay.actions.length,
      actions:replay.actions.slice(0,120), startedAt:replay.startedAt || now,
      createdAt:now, durationSeconds:Math.max(0,Math.round((now-(replay.startedAt||now))/1000))
    };
    data.history.unshift(item);
    data.history = data.history.slice(0,30);
    data.active = null;
    if (ranked) {
      data.matches++;
      if (won) {
        data.wins++;
        data.xp += mode === 'bot' ? 35 : 10;
        data.rating = Math.min(3000, data.rating + (mode === 'bot' ? 18 : 3));
        updateDailyProgress('wins');
        updateWeeklyProgress(true);
      } else {
        data.losses++;
        data.xp += mode === 'bot' ? 15 : 5;
        data.rating = Math.max(0, data.rating - (mode === 'bot' ? 10 : 2));
        updateWeeklyProgress(false);
      }
      updateDailyProgress('played');
      const today = todayKey();
      if (data.lastPlayed !== today) {
        const previous = data.lastPlayed ? new Date(data.lastPlayed + 'T00:00:00Z') : null;
        const current = new Date(today + 'T00:00:00Z');
        const diff = previous ? Math.round((current-previous)/86400000) : 0;
        data.currentStreak = diff === 1 ? data.currentStreak + 1 : 1;
        data.bestStreak = Math.max(data.bestStreak,data.currentStreak);
        data.lastPlayed = today;
      }
      updateBadges();
    }
    persist();
    return item;
  }
  function getState() {
    const rank = getRank(data.rating);
    const next = ranks.find(item => item.min > rank.min);
    return {
      version:VERSION, xp:data.xp, rating:data.rating, rank:rank.name,
      nextRank:next?.name || 'Максимальный ранг',
      nextRankAt:next?.min || rank.min,
      matches:data.matches, wins:data.wins, losses:data.losses,
      winRate:data.matches ? Math.round(data.wins/data.matches*100) : 0,
      currentStreak:data.currentStreak, bestStreak:data.bestStreak,
      badges:data.badges.slice(), history:data.history.slice()
    };
  }
  const questDefinitions = [
    {id:'play',title:'Сыграй одну партию',desc:'Заверши матч против ИИ или друга.',target:1,key:'played',reward:20},
    {id:'win',title:'Одержи победу',desc:'Выиграй одну партию.',target:1,key:'wins',reward:35},
    {id:'walls',title:'Поставь три барьера',desc:'Используй барьеры в матче.',target:3,key:'walls',reward:25},
    {id:'puzzle',title:'Реши тактическую задачу',desc:'Ответь правильно на задачу дня.',target:1,key:'puzzle',reward:25}
  ];
  function claimQuest(id) {
    const quest = questDefinitions.find(item => item.id === id);
    if (!quest || data.daily.claimed.includes(id)) return {ok:false,reason:'claimed'};
    if (Number(data.daily[quest.key] || 0) < quest.target) return {ok:false,reason:'locked'};
    data.daily.claimed.push(id);
    data.xp += quest.reward;
    addBadge('quest-' + id);
    updateBadges();
    persist();
    return {ok:true,reward:quest.reward};
  }
  function completePuzzle(id, correct) {
    const day = todayKey();
    if (data.puzzleDays[day]) return {ok:false,reason:'already_done'};
    if (!correct) return {ok:false,reason:'incorrect'};
    data.puzzleDays[day] = id;
    data.daily.puzzle = 1;
    data.xp += 25;
    updateBadges();
    persist();
    return {ok:true,xp:25};
  }
  function getReplay(id) { return data.history.find(item => item.id === id) || null; }
  function formatAction(action) {
    const cell = point => point ? String.fromCharCode(65+Math.max(0,Math.min(8,point.x))) + (9-Math.max(0,Math.min(8,point.y))) : '—';
    if (action.type === 'move') return 'ХОД ' + cell(action.to);
    return 'БАРЬЕР ' + cell(action.center) + ' · ' + (action.axis === 'h' ? 'ГОРИЗОНТАЛЬНЫЙ' : 'ВЕРТИКАЛЬНЫЙ');
  }
  function premiumClaims() {
    try {
      const list = JSON.parse(localStorage.getItem(PREMIUM_CLAIMS_KEY) || '[]');
      return Array.isArray(list) ? list.filter(n => Number.isInteger(n) && n>=1 && n<=30) : [];
    } catch { return []; }
  }
  function claimPremiumReward(tier) {
    const level = Math.max(1,Math.min(30,Math.floor(Number(tier))));
    const pass = window.GALRUSH_SEASON_PASS_API?.getState?.();
    if (!window.GALRUSH_PURCHASES?.has?.('season_pass')) return {ok:false,reason:'not_owned'};
    if (!pass || pass.level < level) return {ok:false,reason:'locked'};
    const claimed = premiumClaims();
    if (claimed.includes(level)) return {ok:false,reason:'claimed'};
    const amount = level === 30 ? 2500 : 180 + level * 35;
    if (!window.GALRUSH_EXTENSION_API?.grantCoins?.(amount)) return {ok:false,reason:'wallet_unavailable'};
    try { localStorage.setItem(PREMIUM_CLAIMS_KEY,JSON.stringify([...claimed,level])); } catch {}
    return {ok:true,coins:amount};
  }
  const aiStyles = {
    balanced:{label:'Сбалансированный',move:0,wall:0},
    aggressive:{label:'Атакующий',move:3,wall:0},
    defensive:{label:'Оборонительный',move:0,wall:3},
    tactical:{label:'Тактик',move:1.5,wall:1.5}
  };
  let aiPersonality = (() => {
    try { const v=localStorage.getItem(AI_KEY); return aiStyles[v] ? v : 'balanced'; } catch { return 'balanced'; }
  })();
  function setAiPersonality(value) {
    if (!aiStyles[value]) return false;
    aiPersonality = value;
    try { localStorage.setItem(AI_KEY,value); } catch {}
    window.GALRUSH_AI_PERSONALITY = value;
    const select = $('#gr32-ai-style');
    if (select) select.value = value;
    return true;
  }
  window.GALRUSH_AI_PERSONALITY = aiPersonality;

  const css = `
    #grV2 .gr32-entry{width:100%;display:flex;align-items:center;gap:12px;padding:13px 15px;border:1px solid #d5e2f5;border-radius:18px;background:linear-gradient(112deg,#18355f,#2865bb 75%,#3985dc);color:#fff;text-align:left;box-shadow:0 10px 24px #1f4d9022}
    #grV2 .gr32-entry-icon{width:40px;height:40px;display:grid;place-items:center;flex:none;border-radius:13px;background:#ffffff20;font-size:21px}
    #grV2 .gr32-entry-copy{flex:1;min-width:0}#grV2 .gr32-entry-copy b{display:block;font-size:13px;font-weight:950}#grV2 .gr32-entry-copy small{display:block;margin-top:4px;color:#d9e8ff;font-size:9px;line-height:1.35}#grV2 .gr32-entry-arrow{font-size:23px}
    #gr32-modal{position:fixed;inset:0;z-index:2147483645;display:none;align-items:center;justify-content:center;padding:9px;box-sizing:border-box;background:#10213eb8;backdrop-filter:blur(8px);font-family:inherit;color:#1c3049}
    #gr32-modal.open{display:flex}#gr32-modal .panel{width:min(720px,100%);height:min(880px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;border:1px solid #dbe5f1;border-radius:22px;background:#f6f8fc;box-shadow:0 24px 80px #06152f55}
    #gr32-modal .head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#fff;border-bottom:1px solid #e4eaf2}
    #gr32-modal .brand{width:36px;height:36px;display:grid;place-items:center;border-radius:11px;background:#e8f0ff;color:#2464d1;font-size:18px}
    #gr32-modal .head-copy{flex:1;min-width:0}#gr32-modal .head-copy b{display:block;font-size:13px;font-weight:1000}#gr32-modal .head-copy small{display:block;margin-top:3px;color:#8190a4;font-size:8px}
    #gr32-modal .close{width:35px;height:35px;border:0;border-radius:10px;background:#edf2f8;color:#314761;font-size:22px}
    #gr32-modal .tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;padding:8px;background:#fff;border-bottom:1px solid #e8edf4}
    #gr32-modal .tab{min-width:0;padding:9px 3px;border:1px solid #e4eaf2;border-radius:10px;background:#f6f8fc;color:#667b96;font-size:8px;font-weight:950}
    #gr32-modal .tab.active{background:#e8f0ff;border-color:#c8d9f5;color:#1e5ab7}
    #gr32-modal .body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px}
    #gr32-modal .hero{padding:15px;border-radius:17px;background:linear-gradient(120deg,#172e58,#2556a0 72%,#3777cd);color:#fff}
    #gr32-modal .hero-top{display:flex;align-items:flex-end;justify-content:space-between;gap:8px}
    #gr32-modal .kicker{font-size:8px;font-weight:1000;letter-spacing:1.3px;color:#bed3f0}
    #gr32-modal .big{font-size:28px;line-height:1.05;font-weight:1000}#gr32-modal .big small{font-size:10px;color:#d5e5fb}
    #gr32-modal .hero small{font-size:9px;color:#d5e5fb}
    #gr32-modal .bar{height:7px;margin-top:12px;border-radius:99px;background:#ffffff30;overflow:hidden}
    #gr32-modal .bar i{display:block;height:100%;background:#ffdb78;border-radius:99px}
    #gr32-modal .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
    #gr32-modal .stat{padding:11px;border:1px solid #e2eaf3;border-radius:13px;background:#fff}
    #gr32-modal .stat small{display:block;color:#8392a6;font-size:8px;font-weight:900}#gr32-modal .stat b{display:block;margin-top:4px;color:#213a5a;font-size:17px}
    #gr32-modal .section{display:flex;justify-content:space-between;align-items:center;gap:7px;margin:17px 2px 8px;color:#73839a;font-size:9px;font-weight:1000;letter-spacing:1px}
    #gr32-modal .card{padding:12px;margin-bottom:8px;border:1px solid #e2eaf3;border-radius:14px;background:#fff}
    #gr32-modal .card h3{margin:0;color:#273d58;font-size:12px}
    #gr32-modal .card p{margin:6px 0 0;color:#708198;font-size:9px;line-height:1.5}
    #gr32-modal .btn{min-height:34px;padding:0 12px;border:0;border-radius:10px;background:#2465d4;color:#fff;font-size:9px;font-weight:950}
    #gr32-modal .btn.secondary{border:1px solid #dfe7f1;background:#f5f8fc;color:#526984}
    #gr32-modal .btn:disabled{background:#e9eef5;color:#95a2b3}
    #gr32-modal .options{display:grid;gap:7px;margin-top:10px}
    #gr32-modal .option{width:100%;padding:10px;border:1px solid #e1e9f2;border-radius:10px;background:#f8fafd;color:#344a65;text-align:left;font-size:9px;font-weight:800}
    #gr32-modal .option.correct{border-color:#9bd7b8;background:#eaf8f0;color:#18724d}
    #gr32-modal .option.wrong{border-color:#edb3b3;background:#fff0f0;color:#a33d3d}
    #gr32-modal .muted{color:#8796a9;font-size:8px;line-height:1.5}
    #gr32-modal .quest-row{display:flex;align-items:center;gap:10px}
    #gr32-modal .quest-copy{min-width:0;flex:1}
    #gr32-modal .quest-copy b{display:block;color:#273d58;font-size:10px}
    #gr32-modal .quest-copy small{display:block;margin-top:3px;color:#8190a4;font-size:8px}
    #gr32-modal .progress{height:5px;margin-top:7px;border-radius:99px;background:#edf1f6;overflow:hidden}
    #gr32-modal .progress i{display:block;height:100%;background:#3c9b73;border-radius:99px}
    #gr32-modal .replay-row{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #edf1f6}
    #gr32-modal .replay-row:last-child{border-bottom:0}
    #gr32-modal .replay-copy{min-width:0;flex:1}
    #gr32-modal .replay-copy b{display:block;color:#273d58;font-size:9px}
    #gr32-modal .replay-copy small{display:block;margin-top:3px;color:#8190a4;font-size:8px}
    #gr32-modal .step-box{padding:14px;border:1px solid #e1e9f2;border-radius:13px;background:#fff;text-align:center}
    #gr32-modal .step-box b{display:block;margin-bottom:7px;font-size:19px;color:#1d5dbb}
    #gr32-modal input,#gr32-modal select{width:100%;min-height:38px;box-sizing:border-box;padding:8px 10px;border:1px solid #dce5ef;border-radius:10px;background:#fff;color:#2d425c;font:inherit;font-size:10px}
    #gr32-modal .field{display:grid;gap:5px;margin:8px 0}
    #gr32-modal .field label{font-size:8px;font-weight:900;color:#76879d}
    #gr32-modal .payment-row{display:flex;align-items:center;gap:8px;margin-top:8px}
    #gr32-modal .payment-row .btn{flex:1}
    #gr32-modal .notice{margin-top:9px;padding:10px;border-radius:10px;background:#fff8e9;color:#80652d;font-size:8px;line-height:1.5}
    #gr32-modal .notice.error{background:#fff0f0;color:#a13c3c}
    #gr32-modal .notice.success{background:#eaf8f0;color:#18724d}
    @media(max-width:420px){#gr32-modal{padding:0}#gr32-modal .panel{height:100%;border-radius:0}#gr32-modal .body{padding:9px}#gr32-modal .tabs{gap:3px;padding:6px}#gr32-modal .tab{padding:9px 1px;font-size:7px}}
  `;
  let root = null, screen = null, modal = null, activeTab = 'today', replayIndex = 0, replayId = null, purchaseMessage = '', purchaseMessageType = '';
  let sb = null, session = null, entitlements = {};
  const rank = () => getRank(data.rating);
  const number = value => new Intl.NumberFormat('ru-RU').format(value);
  function open(tab='today') {
    activeTab = tab;
    render();
    modal?.classList.add('open');
    if (modal) modal.querySelector('.body').scrollTop = 0;
  }
  function close() { modal?.classList.remove('open'); }
  function entry() {
    const home = $('.gr29-home', root);
    if (!home || home.querySelector('[data-gr32-open]')) return;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'gr32-entry'; button.dataset.gr32Open = '1';
    button.innerHTML = '<span class="gr32-entry-icon">♜</span><span class="gr32-entry-copy"><b>ЦЕНТР СОРЕВНОВАНИЙ</b><small>Задача дня · миссии · ранг · история матчей</small></span><span class="gr32-entry-arrow">›</span>';
    const season = home.querySelector('[data-gr31-open]');
    const fast = $('.gr29-fast', home);
    if (season) season.insertAdjacentElement('afterend', button);
    else if (fast) fast.insertAdjacentElement('afterend', button);
    else home.prepend(button);
  }
  function baseMarkup() {
    const r = rank();
    const next = ranks.find(item => item.min > r.min);
    const progress = next ? Math.max(0,Math.min(100,(data.rating-r.min)/(next.min-r.min)*100)) : 100;
    return '<section class="hero"><div class="kicker">GAL RUSH · ТВОЙ ПРОГРЕСС</div><div class="hero-top"><div class="big">' + esc(r.name) + '<small> · рейтинг ' + number(data.rating) + '</small></div><div class="kicker">' + number(data.xp) + ' XP</div></div><div class="bar"><i style="width:' + progress + '%"></i></div><small>До следующего ранга: ' + (next ? number(next.min-data.rating) + ' очков' : 'максимальный ранг') + '</small></section>' +
      '<div class="grid"><article class="stat"><small>МАТЧИ</small><b>' + data.matches + '</b></article><article class="stat"><small>ПОБЕДЫ</small><b>' + data.wins + '</b></article><article class="stat"><small>ПОБЕДЫ, %</small><b>' + (data.matches?Math.round(data.wins/data.matches*100):0) + '%</b></article><article class="stat"><small>ЛУЧШАЯ СЕРИЯ</small><b>' + data.bestStreak + ' дней</b></article></div>';
  }
  function todayMarkup() {
    const puzzle = puzzleForToday();
    const solved = !!data.puzzleDays[todayKey()];
    return baseMarkup() +
      '<div class="section"><span>ТАКТИЧЕСКАЯ ЗАДАЧА ДНЯ</span><span>' + (solved?'РЕШЕНО':'+25 XP') + '</span></div>' +
      '<article class="card"><h3>' + esc(puzzle.title) + '</h3><p>' + esc(puzzle.scenario) + '</p><p><b>' + esc(puzzle.question) + '</b></p>' +
      '<div class="options">' + puzzle.answers.map((answer,i)=>'<button type="button" class="option" data-puzzle-answer="' + i + '"' + (solved?' disabled':'') + '>' + esc(answer) + '</button>').join('') + '</div>' +
      '<p class="muted" data-puzzle-feedback>' + (solved?'Задача дня решена. '+puzzle.explain:'Выбери один вариант ответа. За правильный ответ начисляется 25 XP.') + '</p></article>' +
      '<div class="section"><span>ЕЖЕНЕДЕЛЬНОЕ СОБЫТИЕ</span><span>' + data.weekly.score + ' / 15 очков</span></div>' +
      '<article class="card"><h3>Тактическая неделя</h3><p>Зарабатывай 3 очка за победу и 1 за завершённую партию. Это личное событие на устройстве, не глобальный турнир.</p><div class="progress"><i style="width:' + Math.min(100,data.weekly.score/15*100) + '%"></i></div></article>' +
      '<div class="section"><span>ДУЭЛЬ С ДРУГОМ</span></div><article class="card"><h3>На одном устройстве</h3><p>Передай телефон второму игроку и сыграйте по очереди. Онлайн-комнаты и сетевую синхронизацию пока не выдаём за готовую функцию.</p><button class="btn" type="button" data-local-duel>НАЧАТЬ ДУЭЛЬ</button></article>';
  }
  function questsMarkup() {
    return questDefinitions.map(q=>{
      const progress = Math.min(q.target,Number(data.daily[q.key]||0));
      const claimed = data.daily.claimed.includes(q.id);
      const ready = progress >= q.target;
      return '<article class="card"><div class="quest-row"><div class="quest-copy"><b>' + esc(q.title) + '</b><small>' + esc(q.desc) + '</small><div class="progress"><i style="width:' + progress/q.target*100 + '%"></i></div></div><button class="btn" type="button" data-claim-quest="' + q.id + '"' + (!ready||claimed?' disabled':'') + '>' + (claimed?'ПОЛУЧЕНО':ready?'ЗАБРАТЬ':'+'+q.reward+' XP') + '</button></div><p class="muted">' + progress + ' / ' + q.target + '</p></article>';
    }).join('') + '<p class="muted">Ежедневные задания обновляются по дате UTC. Награды начисляются один раз за день.</p>';
  }
  function statsMarkup() {
    const r = getRank(data.rating);
    return baseMarkup() + '<div class="section"><span>ДОСТИЖЕНИЯ</span><span>' + data.badges.length + '</span></div>' +
      '<article class="card"><h3>' + esc(r.icon+' '+r.name) + '</h3><p>Ранг, рейтинг и статистика пока считаются локально на этом устройстве. Это не глобальный онлайн-рейтинг.</p><p>Текущая серия: ' + data.currentStreak + ' дней · лучшая серия: ' + data.bestStreak + ' дней.</p></article>' +
      '<div class="section"><span>СТИЛЬ ИГРЫ ИИ</span></div><article class="card"><h3>Стиль соперника</h3><p>Настрой приоритет ИИ: чаще продвигаться к финишу или чаще выбирать барьеры при близкой оценке ходов.</p><div class="field"><label for="gr32-ai-style">ПОВЕДЕНИЕ ИИ</label><select id="gr32-ai-style">' + Object.entries(aiStyles).map(([id,item])=>'<option value="'+id+'" '+(id===aiPersonality?'selected':'')+'>'+esc(item.label)+'</option>').join('') + '</select></div><p class="muted">Настройка влияет только на близкие по оценке варианты, не отключая поиск и правила игры.</p></article>' +
      '<div class="section"><span>ПОЛУЧЕННЫЕ ЗНАКИ</span></div><article class="card"><p>' + (data.badges.length ? data.badges.map(esc).join(' · ') : 'Пока нет знаков. Сыграй партии и решай задачи дня.') + '</p></article>';
  }
  function replayListMarkup() {
    if (!data.history.length) return '<article class="card"><h3>История пока пуста</h3><p>Заверши первую партию — здесь появится журнал её ходов.</p></article>';
    return data.history.map(item=>{
      const date = new Date(item.createdAt).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
      return '<article class="card"><div class="replay-row"><div class="replay-copy"><b>' + (item.result==='win'?'ПОБЕДА':'ПОРАЖЕНИЕ') + ' · ' + (item.mode==='bot'?'ПРОТИВ ИИ':'ЛОКАЛЬНАЯ ДУЭЛЬ') + '</b><small>' + esc(date) + ' · ' + item.moves + ' записанных действий · ' + esc(item.difficulty) + '</small></div><button class="btn secondary" type="button" data-replay="' + esc(item.id) + '">ХОДЫ</button></div></article>';
    }).join('');
  }
  function replayMarkup() {
    const item = getReplay(replayId);
    if (!item) return '<article class="card"><h3>Выбери партию</h3><p>Запись содержит порядок ходов и барьеров, а не видео матча.</p></article>' + replayListMarkup();
    const actions = item.actions || [];
    const current = actions[Math.min(replayIndex,Math.max(0,actions.length-1))];
    return '<article class="card"><h3>' + (item.result==='win'?'Победа':'Поражение') + ' · ' + item.moves + ' действий</h3><p>' + new Date(item.createdAt).toLocaleString('ru-RU') + '</p><div class="step-box"><small>ДЕЙСТВИЕ ' + (actions.length?replayIndex+1:0) + ' / ' + actions.length + '</small><b>' + (current?esc(formatAction(current)):'НЕТ ЗАПИСАННЫХ ХОДОВ') + '</b><p class="muted">' + (current?(current.owner==='cpu'?'Соперник ИИ':'Игрок'):'Партия без журнала действий') + '</p></div><div class="payment-row"><button type="button" class="btn secondary" data-replay-prev ' + (replayIndex<=0?'disabled':'') + '>НАЗАД</button><button type="button" class="btn" data-replay-next ' + (replayIndex>=actions.length-1?'disabled':'') + '>ДАЛЕЕ</button></div><button type="button" class="btn secondary" data-replay-back style="margin-top:8px">К СПИСКУ ПАРТИЙ</button></article>';
  }
  function paymentsMarkup() {
    const currentUser=session?.user;
    const auth=currentUser
      ? '<article class="card"><h3>Игровой аккаунт подключён</h3><p>' + esc(currentUser.email || 'Гостевой аккаунт') + '</p><p class="muted">Профиль и социальные функции доступны через GAL RUSH Social.</p><button class="btn secondary" type="button" data-auth-signout>ВЫЙТИ</button></article>'
      : '<article class="card"><h3>Игровой аккаунт</h3><p>Создай аккаунт или войди, чтобы сохранять прогресс.</p><div class="field"><label for="gr32-email">EMAIL</label><input id="gr32-email" type="email" autocomplete="email" placeholder="name@example.com"></div><div class="field"><label for="gr32-password">ПАРОЛЬ</label><input id="gr32-password" type="password" autocomplete="current-password" minlength="8" placeholder="Не менее 8 символов"></div><div class="payment-row"><button class="btn" type="button" data-auth-signin>ВОЙТИ</button><button class="btn secondary" type="button" data-auth-signup>СОЗДАТЬ</button></div></article>';
    const purchaseNotice = window.GALRUSH_PLATFORM?.isYandexGames
      ? '<div class="notice">Покупки в этой версии оформляются через Яндекс Игры. Войди в игровой аккаунт, чтобы привязать покупки и восстановить их после перезапуска. Каталог товаров находится в магазине на главном экране GAL RUSH.</div>'
      : '<div class="notice">Покупки за реальные деньги — <b>СКОРО</b>. Сейчас GAL RUSH зарабатывает на рекламе. Косметические предметы за игровые GC доступны в магазине.</div>';
    return '<article class="card"><h3>АККАУНТ И ПОКУПКИ</h3>' + purchaseNotice + '</article>' + auth;
  }
  function render() {
    if (!modal) return;
    const body = $('.body',modal);
    const views = {
      today:todayMarkup,
      quests:questsMarkup,
      stats:statsMarkup,
      replays:()=> replayId ? replayMarkup() : replayListMarkup(),
      payments:paymentsMarkup
    };
    body.innerHTML = (views[activeTab] || views.today)();
    modal.querySelectorAll('.tab').forEach(button=>button.classList.toggle('active',button.dataset.tab===activeTab));
  }
  function setMessage(message,type='') { purchaseMessage=message;purchaseMessageType=type;render(); }
  async function refreshEntitlements() {
    if (!sb || !session?.user?.id) { entitlements={}; applyNoAds(); return; }
    const {data:rows,error} = await sb.from('player_entitlements')
      .select('product_key,status').eq('user_id',session.user.id);
    if (error) {
      console.warn('GAL RUSH entitlement refresh failed:',error.message);
      return;
    }
    entitlements={};
    for (const row of rows||[]) if (row.status==='active') entitlements[row.product_key]=true;
    applyNoAds();
    if (modal?.classList.contains('open') && activeTab==='payments') render();
  }
  function applyNoAds() {
    if (window.GALRUSH_ADS) {
      const platformAdsReady = window.GALRUSH_PLATFORM?.isYandexGames
        ? !!window.GALRUSH_PLATFORM.adsReady
        : baseAdsEnabled;
      window.GALRUSH_ADS.enabled=entitlements.no_ads ? false : platformAdsReady;
      window.GALRUSH_ADS.lastStatus=entitlements.no_ads ? 'entitled-no-ads' : (window.GALRUSH_ADS.ready ? 'ready' : window.GALRUSH_ADS.lastStatus);
    }
    document.documentElement.dataset.galrushNoAds=entitlements.no_ads?'1':'0';
    document.dispatchEvent(new CustomEvent('galrush:entitlements-updated'));
  }
  async function ensureSupabaseGlobal() {
    if (typeof window.supabase?.createClient === 'function') return true;
    const urls = [
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1',
      'https://unpkg.com/@supabase/supabase-js@2.120.1'
    ];
    for (const url of urls) {
      try {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = url;
          script.async = true;
          script.dataset.gr32SupabaseLoader = '1';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Supabase SDK failed to load'));
          document.head.appendChild(script);
        });
        if (typeof window.supabase?.createClient === 'function') return true;
      } catch (error) {
        console.warn('GAL RUSH Supabase SDK fallback failed:', String(error?.message || error));
      }
    }
    return typeof window.supabase?.createClient === 'function';
  }
  async function initSupabase() {
    const config=window.GALRUSH_BACKEND_CONFIG||{};
    if (!config.url||!config.publishableKey) return;
    if (typeof window.supabase?.createClient !== 'function') await ensureSupabaseGlobal();
    const create=window.supabase?.createClient;
    if (typeof create!=='function') { console.warn('GAL RUSH account SDK is unavailable.'); return; }
    try {
      sb=create(config.url,config.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      const {data}=await sb.auth.getSession();
      session=data?.session||null;
      document.dispatchEvent(new CustomEvent('galrush:session-updated',{detail:{session}}));
      sb.auth.onAuthStateChange((_event,next)=>{session=next;document.dispatchEvent(new CustomEvent('galrush:session-updated',{detail:{session}}));refreshEntitlements().catch(()=>{});});
      await refreshEntitlements();
    } catch(error) {
      sb=null;
      console.warn('GAL RUSH backend initialization failed:',String(error));
    }
  }
  async function signUp() {
    if (!sb) return setMessage('Сервис аккаунтов пока не подключён. Проверь интернет и настройки проекта.','error');
    const email=$('#gr32-email',modal)?.value.trim();
    const password=$('#gr32-password',modal)?.value||'';
    if (!email || password.length<8) return setMessage('Укажи email и пароль минимум из 8 символов.','error');
    const {data:result,error}=await sb.auth.signUp({email,password});
    if (error) return setMessage(error.message,'error');
    session=result.session||null;
    if (session) document.dispatchEvent(new CustomEvent('galrush:session-updated'));
    if (!session) return setMessage('Аккаунт создан. Подтверди email по письму, затем войди.','success');
    await refreshEntitlements();
    setMessage('Аккаунт создан и подключён. Покупки можно восстановить через вход.','success');
  }
  async function signIn() {
    if (!sb) return setMessage('Сервис аккаунтов пока не подключён. Проверь интернет и настройки проекта.','error');
    const email=$('#gr32-email',modal)?.value.trim();
    const password=$('#gr32-password',modal)?.value||'';
    if (!email || !password) return setMessage('Укажи email и пароль.','error');
    const {data:result,error}=await sb.auth.signInWithPassword({email,password});
    if (error) return setMessage(error.message,'error');
    session=result.session||null;
    document.dispatchEvent(new CustomEvent('galrush:session-updated'));
    await refreshEntitlements();
    setMessage('Вход выполнен. Покупки и профиль синхронизированы.','success');
  }
  async function purchase(productKey) {
    if (window.Capacitor?.isNativePlatform?.()) {
      open('payments');setMessage('Для Android требуется отдельная интеграция Google Play Billing. Покупка в этой сборке выключена.','error'); return;
    }
    if (window.self !== window.top || !(location.hostname === 'gal-rush.pages.dev' || location.hostname.endsWith('.gal-rush.pages.dev'))) {
      open('payments');setMessage('Покупки доступны только в самостоятельной веб-версии GAL RUSH на домене gal-rush.pages.dev. Встроенные игровые площадки не используют этот Checkout.','error');return;
    }
    if (!sb) { open('payments');setMessage('Сервис аккаунтов не подключён. Проверь интернет-соединение и настройки проекта.','error');return; }
    if (!session?.user) { open('payments');setMessage('Сначала создай игровой аккаунт или войди. Покупки без аккаунта не сохранятся для восстановления.','error');return; }
    if (entitlements[productKey]) { setMessage('Эта покупка уже активна на аккаунте.','success');return; }
    setMessage('Создаём защищённую страницу оплаты…');
    const {data:checkoutData,error}=await sb.functions.invoke('galrush-checkout',{body:{product_key:productKey}});
    if (error || !checkoutData?.url) {
      const code=checkoutData?.error;
      const message=code==='payments_not_configured'||code==='product_price_not_configured'
        ? 'Stripe ещё не настроен владельцем игры: нужны ключи и ID цен в настройках Supabase.'
        : code==='already_owned'?'Эта покупка уже есть у аккаунта.':'Не удалось открыть оплату. Повтори позже.';
      setMessage(message,'error');return;
    }
    window.location.assign(checkoutData.url);
  }
  function openPurchaseReturn() {
    const status=new URLSearchParams(location.search).get('galrush_purchase');
    if (!status) return;
    history.replaceState({},'',location.pathname+location.hash);
    if (status==='success') {
      purchaseMessage='Stripe вернул тебя в игру. Доступ появится после серверного подтверждения платежа.';
      purchaseMessageType='success';
      setTimeout(()=>refreshEntitlements().then(()=>{if(modal?.classList.contains('open'))render();}),1800);
    } else {
      purchaseMessage='Оплата отменена. Деньги не списаны, если ты не завершал платёж.';
      purchaseMessageType='';
    }
  }
  function click(event) {
    const target=event.target;
    if (target.closest('[data-gr32-open]')) { event.preventDefault();open('today');return; }
    if (target.closest('[data-gr32-close]') || target===modal) { close();return; }
    const tab=target.closest('[data-tab]');
    if (tab && modal.contains(tab)) { activeTab=tab.dataset.tab;render();return; }
    const answer=target.closest('[data-puzzle-answer]');
    if (answer) {
      const puzzle=puzzleForToday(),choice=Number(answer.dataset.puzzleAnswer),correct=choice===puzzle.correct;
      if (data.puzzleDays[todayKey()]) return;
      const feedback=$('[data-puzzle-feedback]',modal);
      if (!correct) {
        answer.disabled=true;
        answer.classList.add('wrong');
        if(feedback)feedback.textContent='Не совсем. Попробуй ещё раз: '+puzzle.explain;
        return;
      }
      modal.querySelectorAll('[data-puzzle-answer]').forEach((button,index)=>{
        button.disabled=true;
        if(index===puzzle.correct)button.classList.add('correct');
      });
      const result=completePuzzle(puzzle.id,true);
      if(result.ok) {
        if(feedback)feedback.textContent='Верно. '+puzzle.explain+' +25 XP.';
        render();
      }
      return;
    }
    const claim=target.closest('[data-claim-quest]');
    if(claim) {
      const result=claimQuest(claim.dataset.claimQuest);
      if(result.ok) render();
      return;
    }
    if (target.closest('[data-local-duel]')) {
      close();
      root.querySelector('[data-act="local"]')?.click();
      return;
    }
    const replay=target.closest('[data-replay]');
    if(replay) { replayId=replay.dataset.replay;replayIndex=0;render();return; }
    if(target.closest('[data-replay-next]')) { replayIndex++;render();return; }
    if(target.closest('[data-replay-prev]')) { replayIndex=Math.max(0,replayIndex-1);render();return; }
    if(target.closest('[data-replay-back]')) { replayId=null;render();return; }
    const style=target.closest('#gr32-ai-style');
    if(style) setAiPersonality(style.value);
    const buy=target.closest('[data-purchase]');
    if(buy) { purchase(buy.dataset.purchase);return; }
    if(target.closest('[data-auth-signup]')) { signUp();return; }
    if(target.closest('[data-auth-signin]')) { signIn();return; }
    if(target.closest('[data-auth-signout]')) { sb?.auth.signOut({scope:'local'}).then(()=>{session=null;entitlements={};render();});return; }
  }
  function attach() {
    root=$('#grV2');
    if(!root || root.dataset.gr32CompetitiveInstalled) return !!root;
    screen=$('#g2-screen',root);
    if(!screen) return false;
    root.dataset.gr32CompetitiveInstalled='1';
    const style=document.createElement('style');style.id='gr32-competitive-style';style.textContent=css;document.head.appendChild(style);
    modal=document.createElement('div');modal.id='gr32-modal';
    modal.innerHTML='<section class="panel" role="dialog" aria-modal="true" aria-label="Центр соревнований"><header class="head"><span class="brand">♜</span><span class="head-copy"><b>ЦЕНТР GAL RUSH</b><small>Задания · ранг · повторы · аккаунт</small></span><button type="button" class="close" data-gr32-close aria-label="Закрыть">×</button></header><nav class="tabs"><button class="tab active" data-tab="today">СЕГОДНЯ</button><button class="tab" data-tab="quests">МИССИИ</button><button class="tab" data-tab="stats">СТАТИСТИКА</button><button class="tab" data-tab="replays">ПОВТОРЫ</button><button class="tab" data-tab="payments">АККАУНТ</button></nav><main class="body"></main></section>';
    document.body.appendChild(modal);
    document.addEventListener('click',click,true);
    modal.addEventListener('change',event=>{
      if(event.target?.id==='gr32-ai-style') setAiPersonality(event.target.value);
    });
    const observer=new MutationObserver(entry);observer.observe(screen,{childList:true,subtree:true});
    entry();
    window.GALRUSH_COMPETITIVE={
      recordAction,recordResult,getState,getReplay,formatAction,
      claimQuest,completePuzzle,claimPremiumReward,premiumClaims,
      getAiPersonality:()=>aiPersonality,
      setAiPersonality,
      getEntitlements:()=>({...entitlements}),
      open:(tab='today')=>open(tab)
    };
    window.GALRUSH_PURCHASES={
      has:key=>!!entitlements[key],
      purchase,
      refresh:refreshEntitlements,
      signIn:signIn,signUp:signUp,
      getSession:()=>session,
      isAuthenticated:()=>!!session?.access_token,
      getEntitlements:()=>({...entitlements}),
      get status(){return sb?'backend-ready':'backend-unavailable';}
    };
    initSupabase().catch(()=>{});
    document.addEventListener('galrush:session-updated',event=>{
      if(event?.detail && Object.prototype.hasOwnProperty.call(event.detail,'session')){
        session=event.detail.session||null;
        refreshEntitlements().catch(()=>{});
      }
    });
    openPurchaseReturn();
    window.GALRUSH_RELEASE=Object.assign({},window.GALRUSH_RELEASE||{},{
      version:VERSION,
      features:[...(window.GALRUSH_RELEASE?.features||[]),
        'daily-tactical-puzzles','daily-quests','local-ranks-stats',
        'match-action-replays','ai-personalities','secure-stripe-checkout-foundation',
        'account-linked-entitlements','premium-pass-claims']
    });
    return true;
  }
  document.addEventListener('DOMContentLoaded',attach,{once:true});
  document.addEventListener('galrush:v2-ready',attach);
  if(!attach()) {
    const watch=new MutationObserver(()=>{if(attach())watch.disconnect();});
    watch.observe(document.documentElement,{childList:true,subtree:true});
  }
})();
