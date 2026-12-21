(() => {
  'use strict';
  const loaderScript = document.currentScript;
  const baseUrl = loaderScript?.src || location.href;
  const parts = [
    'gal-rush-2-data-01.txt','gal-rush-2-data-02.txt','gal-rush-2-data-03.txt',
    'gal-rush-2-data-04.txt','gal-rush-2-data-05.txt','gal-rush-2-data-06.txt',
    'gal-rush-2-data-07.txt','gal-rush-2-data-08.txt','gal-rush-2-data-09.txt',
    'gal-rush-2-data-10.txt'
  ];
  function replaceOnce(source, marker, replacement, label) {
    const index = source.indexOf(marker);
    if (index < 0) throw new Error('Не удалось применить исправление GAL RUSH: ' + label);
    if (source.indexOf(marker, index + marker.length) >= 0) {
      throw new Error('Неоднозначная точка исправления GAL RUSH: ' + label);
    }
    return source.slice(0, index) + replacement + source.slice(index + marker.length);
  }
  function patchRuntime(source) {
    const original = source;
    source = replaceOnce(source,
      "  const STORE = 'galrush_v2_profile_v1';",
      "  let infiniteWallsMode = false;\n  let adMuted = false;\n  let lastAdRequestAt = 0;\n  const STORE = 'galrush_v2_profile_v1';",
      'V2_MODE_STATE');
    const tick = String.fromCharCode(96);
    const renderStart = source.indexOf("    screen.innerHTML='<div class=\"g2-match-head\">");
    const renderEnd = source.indexOf(";\n    renderBoard();", renderStart);
    if (renderStart < 0 || renderEnd < 0) throw new Error('Не найдена разметка игрового поля GAL RUSH.');
    const matchMarkup = [
      '<div class="g2-match-head"><b>КЛАССИЧЕСКАЯ ПАРТИЯ</b><div class="g2-match-actions"><button data-act="settings" aria-label="Настройки" title="Настройки">⚙</button><button class="g2-surrender" data-act="surrender">Сдаться</button></div></div>',
      '<div class="g2-player rival ${game.turn===1?\'active\':\'\'}"><i class="g2-orb"></i><div><b>${escapeHtml(playerLabel(1))} · ДВИЖЕНИЕ ВНИЗ ↓</b><small>${infiniteWallsMode?\'∞ стен\':p1.walls+\' стен\'} · ${clockText(p1.timeLeft)}</small></div></div>',
      '<div class="g2-turn"><b id="g2-turn-label">${game.turn===0?\'ВАШ ХОД\':(gameMode===\'cpu\'?\'ХОД ИИ\':\'ХОД ИГРОКА 2\')}</b><strong id="g2-clock">00:30</strong></div>',
      '<div class="g2-board-area"><div class="g2-board" id="g2-board" role="grid" aria-label="Поле 9 на 9. Соперник идёт сверху вниз, ты идёшь снизу вверх."></div></div>',
      '<div class="g2-player mine ${game.turn===0?\'active\':\'\'}"><i class="g2-orb"></i><div><b>${escapeHtml(playerLabel(0))} · ДВИЖЕНИЕ ВВЕРХ ↑</b><small>${infiniteWallsMode?\'∞ стен\':p0.walls+\' стен\'} · ${clockText(p0.timeLeft)}</small></div></div>',
      '<div class="g2-controls"><button class="g2-control ${game.mode!==\'wall\'?\'active\':\'\'}" data-act="moveMode" ${!humanTurn?\'disabled\':\'\'}>↗  ПЕРЕМЕЩЕНИЕ</button><button class="g2-control ${game.mode===\'wall\'?\'active\':\'\'}" data-act="wallMode" ${!humanTurn||(!infiniteWallsMode&&game.players[game.turn].walls<=0)?\'disabled\':\'\'}>▰  ПОСТАВИТЬ СТЕНУ</button></div>',
      '<div class="g2-controls" style="grid-template-columns:1fr 1fr"><button class="g2-control ${wallOrientation===\'h\'?\'active\':\'\'}" data-act="rotate" ${!humanTurn?\'disabled\':\'\'}>${wallOrientation===\'h\'?\'↔  ГОРИЗОНТАЛЬНО\':\'↕  ВЕРТИКАЛЬНО\'}</button><button class="g2-control" data-act="cancelWall" ${!humanTurn||game.mode!==\'wall\'?\'disabled\':\'\'}>ОТМЕНА СТЕНЫ</button></div>',
      '<div class="g2-hint" id="g2-hint">${game.mode===\'wall\'?\'Перетащи или коснись поля, чтобы выбрать место для стены.\':\'Коснись соседней клетки. Подсветка показывает доступные ходы.\'}</div>',
      '<div class="g2-bottom"><div class="g2-reacts"><button data-react="👍">👍</button><button data-react="👏">👏</button><button data-react="😮">😮</button><button data-react="😂">😂</button></div><div class="g2-status">${gameMode===\'cpu\'?\'ТРЕНИРОВКА\'+(infiniteWallsMode?\' · БЕСКОНЕЧНЫЕ СТЕНЫ\':\'\')+\' · \'+difficulty.toUpperCase():\'ЛОКАЛЬНАЯ ИГРА\'}</div></div>'
    ].join('\\n      ');
    const newRender = '    screen.innerHTML = ' + tick + '\\n      ' + matchMarkup + '\\n    ' + tick + ';';
    source = source.slice(0, renderStart) + newRender + source.slice(renderEnd + 1);
    const extraCss = "\n#grV2 .g2-player{width:100%!important;min-height:40px!important;padding:7px 10px!important}\n#grV2 .g2-board-area{min-height:0}\n@media(max-height:740px){#grV2.match .g2-app{gap:4px}#grV2 .g2-player{min-height:34px!important;padding:4px 8px!important}}";
    const styleAppend = '  style.textContent += ' + JSON.stringify(extraCss) + ';\n  document.head.appendChild(style);';
    source = replaceOnce(source, '  document.head.appendChild(style);', styleAppend, 'OPPOSITE_SIDE_LAYOUT');
    source = replaceOnce(source,
      "    const start=e.target.closest('[data-start]');if(start){newGame(start.dataset.start);return;}",
      `    const start=e.target.closest('[data-start]');if(start){try{newGame(start.dataset.start);}catch(error){console.error('GAL RUSH match start failed:',error);showModal('<div class=\"g2-kicker\">ОШИБКА ЗАПУСКА</div><h2>Не удалось начать партию</h2><p>'+escapeHtml(error?.message||'Внутренняя ошибка игрового модуля.')+'</p><button class=\"g2-primary\" data-close>ПОНЯТНО</button>');}return;}`,
      'START_ERROR_FEEDBACK');
    source = replaceOnce(source,
      "  function finish(winner) {",
      "  function requestMatchAd(){const now=Date.now();if(now-lastAdRequestAt<180000)return false;const shown=window.GALRUSH_ADS?.showAdBreak?.()===true;if(shown)lastAdRequestAt=now;return shown;}\n  function finish(winner) {",
      'AD_REQUEST_COOLDOWN');
    source = replaceOnce(source,
      "if(gameMode==='cpu')setTimeout(()=>window.GALRUSH_ADS?.showAdBreak?.(),1700);",
      "if(gameMode==='cpu')setTimeout(requestMatchAd,1700);",
      'AD_REQUEST_PLACEMENT');
    source = replaceOnce(source,
      'function playSound(freq=520){if(!profile.sound)return;try{',
      'function playSound(freq=520){if(!profile.sound||adMuted||game?.paused)return;try{',
      'AD_MUTE_AUDIO');
    source = replaceOnce(source,
      "  function showMenuFromSetup(){closeModal();setTab('home');}",
      `  window.GALRUSH_V2_API = {\n    getState(){return {status:game?.status||'menu',mode:gameMode,difficulty,turn:game?.turn??null,paused:!!game?.paused,infiniteWalls:infiniteWallsMode,players:game?.players?.map(p=>({x:p.x,y:p.y}))||[]};},\n    pause(){if(!game||game.status!=='playing'||game.paused)return false;game.paused=true;clearInterval(timerId);clearTimeout(aiTimer);return true;},\n    resume(){if(!game||game.status!=='playing'||!game.paused)return false;resumeGame();return true;},\n    setAdMuted(value){adMuted=!!value;return true;}\n  };\n  function showMenuFromSetup(){closeModal();setTab('home');}`,
      'V2_LIFECYCLE_API');
    const shareMarker = `      '<div class="g2-row-head"><b>ОФОРМЛЕНИЕ И ПОМОЩЬ</b></div><div class="g2-grid2"><button class="g2-card" data-act="shop"><span class="ico">◈</span><b>Темы доски</b><small>Три бесплатные палитры</small></button><button class="g2-card" data-act="settings"><span class="ico">⚙</span><b>Настройки</b><small>Звук, вибрация и анимации</small></button><button class="g2-card" data-act="how"><span class="ico">?</span><b>Как играть</b><small>Правила и управление</small></button></div>';`;
    const shareReplacement = `      '<div class="g2-row-head"><b>ОФОРМЛЕНИЕ И ПОМОЩЬ</b></div><div class="g2-grid2"><button class="g2-card" data-act="shop"><span class="ico">◈</span><b>Темы доски</b><small>Три бесплатные палитры</small></button><button class="g2-card" data-act="settings"><span class="ico">⚙</span><b>Настройки</b><small>Звук, вибрация и анимации</small></button><button class="g2-card" data-act="how"><span class="ico">?</span><b>Как играть</b><small>Правила и управление</small></button></div>' + '<button class="g2-secondary" data-act="share" style="width:100%;margin-top:10px">ПРИГЛАСИТЬ ДРУГА ↗</button>';`;
    source = replaceOnce(source, shareMarker, shareReplacement, 'V2_SHARE_BUTTON');
    source = replaceOnce(source, "      case 'how':page='how';renderPage();root.querySelector('#g2-nav').querySelectorAll('button').forEach(b=>b.classList.remove('active'));break;", "      case 'share': {\n        const url=location.href.split('#')[0];\n        const data={title:'GAL RUSH',text:'Сыграй в GAL RUSH — тактическая игра на поле 9×9.',url};\n        if(navigator.share){navigator.share(data).catch(()=>hint('Ссылка на игру: '+url));}\n        else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(url).then(()=>hint('Ссылка на игру скопирована.')).catch(()=>hint('Ссылка на игру: '+url));}\n        else hint('Ссылка на игру: '+url);\n        break;\n      }\n      case 'how':page='how';renderPage();root.querySelector('#g2-nav').querySelectorAll('button').forEach(b=>b.classList.remove('active'));break;", 'V2_SHARE_ACTION');
    const required = ['let infiniteWallsMode = false;','window.GALRUSH_V2_API','ДВИЖЕНИЕ ВНИЗ ↓','ДВИЖЕНИЕ ВВЕРХ ↑','data-act="share"'];
    for (const marker of required) if (!source.includes(marker)) throw new Error('Проверка V2 исправлений не пройдена: '+marker);
    if (source === original) throw new Error('Пакет GAL RUSH 2.5.7 не изменил игровой модуль.');
    return source;
  }
  async function loadGame() {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('Для запуска GAL RUSH 2.0 требуется современный браузер. Обнови Chrome.');
    }
    const chunks = await Promise.all(parts.map(async name => {
      const response = await fetch(new URL('./' + name, baseUrl), { cache: 'no-cache' });
      if (!response.ok) throw new Error('Не удалось загрузить игровой модуль: ' + name);
      return (await response.text()).trim();
    }));
    const encoded = chunks.join('');
    if (encoded.length !== 20496 || encoded.length % 4 !== 0) {
      throw new Error('Повреждён пакет GAL RUSH 2.0: неверная длина данных.');
    }
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const compressed = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const originalSource = await new Response(compressed).text();
    const source = patchRuntime(originalSource);
    const objectUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    const script = document.createElement('script');
    script.src = objectUrl;
    script.onload = () => URL.revokeObjectURL(objectUrl);
    script.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      console.error('GAL RUSH 2.0 не удалось запустить.');
    };
    document.head.appendChild(script);
  }
  loadGame().catch(error => {
    console.error('GAL RUSH 2.0 startup error:', error);
    document.dispatchEvent(new CustomEvent('galrushv2error', { detail: String(error?.message || error) }));
  });
})();
