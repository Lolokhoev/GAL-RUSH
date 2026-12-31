import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview',
  '--host', '127.0.0.1', '--port', '4185', '--strictPort'
], { stdio: 'ignore' });

const injected = `<script>
(() => {
  const errors = [];
  window.addEventListener('error', event => errors.push(String(event.message || event.error || 'window error')));
  window.addEventListener('unhandledrejection', event => errors.push(String(event.reason || 'unhandled rejection')));
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const click = selector => {
    const node = document.querySelector(selector);
    if (!node) throw new Error('Missing element: ' + selector);
    node.click();
    return node;
  };
  const report = state => {
    document.documentElement.dataset.webExperienceState = JSON.stringify(state);
    document.documentElement.dataset.webExperience = state.passed ? 'passed' : 'failed';
  };
  const startMode = async (mode, difficulty, obstacle) => {
    click('[data-open-wizard]');
    await wait(40);
    click('[data-mode-choice="' + mode + '"]');
    click('[data-next]');
    await wait(30);
    click('[data-difficulty-choice="' + difficulty + '"]');
    click('[data-next]');
    await wait(30);
    click('[data-obstacle-choice="' + obstacle + '"]');
    click('[data-start-game]');
    let state = window.GALRUSH_WEB_EXPERIENCE.getState();
    const boardWaitStarted = Date.now();
    while ((!state?.board || !state.board.cell) && Date.now() - boardWaitStarted < 1800) {
      window.dispatchEvent(new Event('resize'));
      await wait(40);
      state = window.GALRUSH_WEB_EXPERIENCE.getState();
    }
    if (!state || state.status !== 'playing' || state.mode !== mode || state.difficulty !== difficulty || state.infinite !== (obstacle === 'infinite')) {
      throw new Error('Game setup mismatch: ' + JSON.stringify(state));
    }
    return state;
  };
  const exitMatch = async () => {
    click('[data-pause]');
    await wait(20);
    click('[data-exit-match]');
    await wait(40);
    if (window.GALRUSH_WEB_EXPERIENCE.getState() !== null) throw new Error('Match did not exit to the main menu.');
  };
  const tapCell = (col, row) => {
    const canvas = document.getElementById('gwBoard');
    const rect = canvas.getBoundingClientRect();
    const board = window.GALRUSH_WEB_EXPERIENCE.getState()?.board;
    if (!board) throw new Error('Board geometry was not initialized before input.');
    const clientX = rect.left + board.x + (col + .5) * board.cell;
    const clientY = rect.top + board.y + (row + .5) * board.cell;
    canvas.dispatchEvent(new PointerEvent('pointerup', {bubbles:true,clientX,clientY,pointerType:'touch'}));
    canvas.dispatchEvent(new MouseEvent('click', {bubbles:true,clientX,clientY}));
  };
  const waitForTurn = async (turn, timeout=6000) => {
    const started=Date.now();
    while(Date.now()-started<timeout){
      const state=window.GALRUSH_WEB_EXPERIENCE.getState();
      if(state&&state.turn===turn)return state;
      await wait(50);
    }
    throw new Error('Timed out waiting for turn '+turn+': '+JSON.stringify(window.GALRUSH_WEB_EXPERIENCE.getState()));
  };
  const tapFirstValidWall = (expectedWalls, expectedPlayerWalls) => {
    for (let row=0; row<8; row++) for (let col=0; col<8; col++) {
      tapCell(col,row);
      const state=window.GALRUSH_WEB_EXPERIENCE.getState();
      if(state.walls>expectedWalls && state.players[0].walls===expectedPlayerWalls) return state;
    }
    throw new Error('No valid wall placement was accepted.');
  };
  window.addEventListener('load', async () => {
    try {
      await wait(900);
      const app = document.getElementById('galRushWebApp');
      if (!app || !window.GALRUSH_WEB_EXPERIENCE) throw new Error('Standalone web game did not initialize.');
      const legacyRoot=document.getElementById('grV2');
      if (legacyRoot && getComputedStyle(legacyRoot).display !== 'none') throw new Error('The previous dashboard is still visible.');
      for (const text of ['Магазин','Профиль','Задания','Статистика']) {
        if (app.innerText.includes(text)) throw new Error('Unwanted section is still visible: ' + text);
      }
      if (app.querySelectorAll('[data-open-wizard],[data-open-settings]').length < 2) throw new Error('Main menu is missing its two primary actions.');
      click('[data-open-settings]');
      click('[data-theme-choice="blue"]');
      click('[data-pref="sound"]');
      click('[data-pref="animations"]');
      click('[data-close-settings]');
      const prefs = window.GALRUSH_WEB_EXPERIENCE.getSettings();
      if (prefs.theme !== 'blue' || prefs.sound !== false || prefs.animations !== false) throw new Error('Settings did not update: ' + JSON.stringify(prefs));
      const saved = JSON.parse(localStorage.getItem('galrush_web_preferences_v1'));
      if (saved.theme !== 'blue' || saved.sound !== false || saved.animations !== false) throw new Error('Settings were not persisted.');
      const race = await startMode('race','hard','infinite');
      if (race.players[0].x !== 3 || race.players[0].y !== 8 || race.players[1].x !== 4 || race.players[1].y !== 8) throw new Error('Both race players must start side-by-side at the bottom.');
      if (!document.getElementById('gwBoard') || document.getElementById('gwBoard').getBoundingClientRect().width < 200) throw new Error('3D board canvas is missing or too small.');
      tapCell(3,7);
      const afterTap = window.GALRUSH_WEB_EXPERIENCE.getState();
      if (afterTap.turn !== 1) throw new Error('The selected player move was not accepted: ' + JSON.stringify(afterTap));
      const afterBot = await waitForTurn(0);
      if (afterBot.players[1].moves === 0 && afterBot.walls === 0) throw new Error('Bot did not answer the player move: ' + JSON.stringify(afterBot));
      if (afterBot.animating !== false) throw new Error('Animation-off setting did not disable pawn movement animation.');
      click('[data-action-mode="wall"]');
      const infiniteAfterWall = tapFirstValidWall(afterBot.walls,10);
      await wait(350);
      if (infiniteAfterWall.walls < 1 || infiniteAfterWall.players[0].walls !== 10) throw new Error('Infinite obstacle mode incorrectly deducted a wall.');
      await exitMatch();
      const classic = await startMode('classic','normal','limited');
      if (classic.players[0].x !== 4 || classic.players[0].y !== 8 || classic.players[1].x !== 4 || classic.players[1].y !== 0) throw new Error('Opposite-side mode has incorrect starting positions.');
      click('[data-action-mode="wall"]');
      const limitedAfterWall = tapFirstValidWall(classic.walls,9);
      await wait(350);
      if (limitedAfterWall.walls < 1 || limitedAfterWall.players[0].walls !== 9) throw new Error('Limited obstacle mode did not deduct one obstacle.');
      await exitMatch();
      const center = await startMode('center','easy','limited');
      if (center.players[0].x !== 4 || center.players[0].y !== 8 || center.players[1].x !== 4 || center.players[1].y !== 0) throw new Error('Center mode has incorrect starting positions.');
      await exitMatch();
      const local = await startMode('local','normal','limited');
      if (local.players[0].x !== 4 || local.players[0].y !== 8 || local.players[1].x !== 4 || local.players[1].y !== 0) throw new Error('Local two-player mode has incorrect starting positions.');
      tapCell(4,7);
      if (window.GALRUSH_WEB_EXPERIENCE.getState().turn !== 1) throw new Error('Local two-player turn did not pass to player 2.');
      tapCell(4,1);
      const localAfterTwoMoves = window.GALRUSH_WEB_EXPERIENCE.getState();
      if (localAfterTwoMoves.turn !== 0 || localAfterTwoMoves.players[0].moves !== 1 || localAfterTwoMoves.players[1].moves !== 1) throw new Error('Local two-player mode did not alternate both turns.');
      await exitMatch();
      const passWaitStarted=Date.now();
      let passEntry=document.querySelector('#galRushWebApp [data-gr31-open]');
      while(!passEntry&&Date.now()-passWaitStarted<3000){await wait(60);passEntry=document.querySelector('#galRushWebApp [data-gr31-open]')}
      if(!passEntry)throw new Error('Season-pass entry was not added to the modern home screen.');
      passEntry.click();
      await wait(120);
      const passModal=document.querySelector('#galRushWebApp #gr31-season-modal.open');
      const passTrack=passModal?.querySelector('[data-gr31-track]');
      if(!passModal||passModal.querySelectorAll('.gr31-tier').length!==30||!passTrack)throw new Error('The horizontal 30-level season pass did not open.');
      if(getComputedStyle(passTrack).display!=='flex'||getComputedStyle(passTrack).overflowX==='visible')throw new Error('Season pass rewards are not arranged horizontally.');
      const passNext=passModal.querySelector('[data-gr31-track-next]');
      passTrack.scrollTo({left:0,behavior:'instant'});await wait(40);passNext.click();await wait(650);
      if(passTrack.scrollLeft<=0)throw new Error('Season pass next control did not scroll the reward cards.');
      passModal.querySelector('[data-gr31-close]').click();await wait(60);
      const sentOnlineActions=[],authAttempts=[],passwordResetEmails=[];
      let fakeAuthUser=null;
      window.GALRUSH_SOCIAL={
        getAuthState(){return{status:'ready',user:fakeAuthUser,username:fakeAuthUser?'e2e_player':null}},
        async authenticate(payload){authAttempts.push(payload);fakeAuthUser={id:'e2e-user',email:payload.email};return{ok:true,user:fakeAuthUser,username:payload.username||'e2e_player'}},
        async requestPasswordReset(email){passwordResetEmails.push(email);return{ok:true}},
        async onLocalAction(action){sentOnlineActions.push(action);return{ok:true}},
        async finishMatch(){return{ok:true}},
        async leaveOnlineRoom(){return{ok:true}}
      };
      const onlineRoom={id:'e2e-room',status:'playing',host_user_id:'test-host',guest_user_id:'test-guest',turn_user_id:'test-host',version:1,game_state:{actions:[]}};
      if (!window.GALRUSH_WEB_EXPERIENCE.applyOnlineRoom(onlineRoom,'test-host')) throw new Error('Online room could not be restored on the modern board.');
      const onlineStart=window.GALRUSH_WEB_EXPERIENCE.getState();
      if (onlineStart.mode!=='online'||onlineStart.online.localIndex!==0||onlineStart.turn!==0) throw new Error('Online host seat or initial turn is incorrect.');
      tapCell(4,7);
      await wait(100);
      if (sentOnlineActions.length!==1||sentOnlineActions[0].type!=='move'||sentOnlineActions[0].to.x!==4||sentOnlineActions[0].to.y!==7) throw new Error('Online player action was not sent to the server bridge.');
      const onlineAfterMove=window.GALRUSH_WEB_EXPERIENCE.getState();
      if(onlineAfterMove.turn!==1) throw new Error('Online turn was not handed to the remote player.');
      click('[data-open-account]');
      click('[data-account-mode="signup"]');
      document.getElementById('gwAccountUsername').value='e2e_player';
      document.getElementById('gwAccountEmail').value='e2e@example.com';
      document.getElementById('gwAccountPassword').value='test-password-123';
      click('[data-account-submit]');
      await wait(100);
      if(!authAttempts.length||authAttempts[0].mode!=='signup'||authAttempts[0].username!=='e2e_player'||authAttempts[0].email!=='e2e@example.com') throw new Error('The registration form did not submit email, password and username to the account service.');
      click('[data-open-account]');
      document.getElementById('gwAccountEmail').value='e2e@example.com';
      click('[data-account-forgot]');
      await wait(80);
      if(passwordResetEmails[0]!=='e2e@example.com')throw new Error('The password recovery button did not request an email reset.');
      report({passed:errors.length===0,modes:['race','classic','center','local','online'],seasonPassHorizontalSwipe:true,difficulty:['hard','normal','easy'],obstacles:['infinite','limited'],settings:prefs,moveAndBot:true,wallPlacement:true,localHotseat:true,onlineRoomRestore:true,onlineActionSync:true,registrationUi:true,passwordRecovery:true,errors});
    } catch (error) {
      report({passed:false,error:String(error && error.stack || error),errors});
    }
  }, { once:true });
})();
</script>`;
const indexPath = new URL('../dist/index.html', import.meta.url);
const e2ePath = new URL('../dist/__e2e-web-experience.html', import.meta.url);
const html = readFileSync(indexPath, 'utf8');
if (!html.includes('</body>')) throw new Error('Built index.html has no closing body tag.');
writeFileSync(e2ePath, html.replace('</body>', injected + '</body>'));

async function waitForPreview() {
  for (let i=0;i<50;i++) {
    try {
      const response = await fetch('http://127.0.0.1:4185/__e2e-web-experience.html');
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve,200));
  }
  throw new Error('Vite preview did not start.');
}

try {
  await waitForPreview();
  const chrome = process.env.CHROME_BIN || 'google-chrome';
  const result = spawnSync(chrome, [
    '--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',
    '--disable-background-networking','--no-first-run','--no-default-browser-check',
    '--window-size=412,915','--force-device-scale-factor=1',
    '--virtual-time-budget=30000','--dump-dom','http://127.0.0.1:4185/__e2e-web-experience.html'
  ], { encoding:'utf8', timeout:60000, maxBuffer:8*1024*1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || 'Chrome exited with ' + result.status);
  const dom = result.stdout || '';
  const state = dom.match(/data-web-experience-state="([^"]*)"/)?.[1] || 'not reported';
  if (!dom.includes('data-web-experience="passed"')) throw new Error('GAL RUSH web experience browser test failed. State: ' + state + '\\n' + (result.stderr || ''));
  console.log('GAL RUSH web 3.9.0 setup flow, bot, obstacles, themes, sound, animations and responsive board test passed. ' + state);
} finally {
  preview.kill('SIGTERM');
  try { unlinkSync(e2ePath); } catch {}
}
