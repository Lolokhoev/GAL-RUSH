import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('RuStore build attaches only the game engine, bounded AI and one simple offline menu', () => {
  const attach = read('scripts/attach-v2.mjs');
  assert.match(attach,/process\.env\.GALRUSH_OFFLINE_BUILD === 'true'/);
  for(const name of ['gal-rush-quoridor-core.js','gal-rush-2.js','gal-rush-ai-2.4.js','gal-rush-offline-menu-3.8.0.js','gal-rush-offline-progress-3.9.0.js']) {
    assert.ok(attach.includes(name),'offline game is missing '+name);
  }
  for(const name of ['gal-rush-home-3.0.2.js','gal-rush-season-pass-3.1.0.js','gal-rush-social-3.3.0.js','gal-rush-competitive-3.2.0.js','gal-rush-global-3.6.0.js','gal-rush-expansion.js','gal-rush-backend-config.js','gal-rush-ads.js']) {
    assert.ok(attach.includes(name),'script removal list or exclusion check is missing '+name);
  }
  assert.ok(attach.includes('const allowedOfflineScripts = new Set(['));
  assert.ok(attach.includes('gal-rush-offline-progress-3.9.0.js'),'offline build must attach local progress and achievements');
  assert.ok(attach.includes('gal-rush-daily-challenge-4.0.0.js'),'offline build must attach daily challenges');
  assert.ok(attach.includes('gal-rush-duel-layout.js'),'offline build must attach safe-area-aware match layout');
  assert.ok(attach.includes('viewport-fit=cover'),'web and Android builds must opt into full safe-area viewport');
  assert.ok(attach.includes('gal-rush-offline-boot-guard'),'offline build must hide the uninitialized game screen before first paint');
  assert.ok(attach.includes('#grV2{visibility:hidden!important}'),'offline boot guard must hide the original game UI until its launcher is ready');
  assert.ok(attach.includes('<title>GAL RUSH 3.9.0</title>'),'offline Android title must match release version');
  assert.ok(attach.includes('<span id="buildText">3.9.0</span>'),'visible offline build number must match the release version');

  const capacitor=read('capacitor.config.ts');
  assert.match(capacitor,/SystemBars:\s*\{/);
  assert.match(capacitor,/insetsHandling:\s*'css'/);
  assert.match(capacitor,/initialViewportFitValueHint:\s*'cover'/);
  const layout=read('public/gal-rush-duel-layout.js');
  assert.ok(layout.includes('var(--safe-area-inset-top,0px)'),'Android SystemBars top inset fallback is missing');
  assert.ok(layout.includes('var(--safe-area-inset-bottom,0px)'),'Android SystemBars bottom inset fallback is missing');
  assert.ok(attach.includes('allowedOfflineScripts.has(file) ? tag :'));
  const offline = attach.slice(attach.indexOf('const tags = offlineBuild ? ['),attach.indexOf('] : ['));
  for(const name of ['gal-rush-quoridor-core.js','gal-rush-2.js','gal-rush-art-patch.js','gal-rush-ai-2.4.js','gal-rush-offline-progress-3.9.0.js','gal-rush-daily-challenge-4.0.0.js','gal-rush-offline-menu-3.8.0.js']) assert.ok(offline.includes(name));
  for(const name of ['social','competitive','season-pass','global-3.6.0','supabase','expansion','ads.js']) assert.ok(!offline.includes(name));
});

test('Russia offline UI exposes only AI, local two-player and practice modes with four difficulties', () => {
  const ui=read('public/gal-rush-offline-menu-3.8.0.js');
  for(const token of ['grOfflineLanding','grOfflineSplash','data-offline-play','gr-start-icon','data-mode="ai"','data-mode="local"','data-mode="practice"',
    "easy:'Лёгкая'","normal:'Средняя'","hard:'Сложная'","expert:'Эксперт'",
    "screen?.querySelector('[data-act=\"' + action + '\"]')",
    "modal.querySelector('[data-start=\"' + engineMode + '\"]')",
    "difficulty.value = selectedDifficulty",
    "state?.status === 'playing'",
    "GALRUSH_OFFLINE_MENU","GALRUSH_OFFLINE_BUILD"]) {
    assert.ok(ui.includes(token),'missing offline mode or difficulty: '+token);
  }
  for(const forbidden of ['Supabase','username','Друзья','Онлайн-комнаты','Магазин','Сезонный пропуск','Рейтинг','Покупки']) {
    assert.ok(!ui.includes(forbidden),'unexpected non-game feature in minimal menu: '+forbidden);
  }
  assert.match(ui,/#grV2:not\(\.match\) #g2-screen>:not\(#grOfflineHome\)/);
  assert.ok(ui.includes('#grV2:not(.match){position:fixed!important;inset:0!important;left:0!important;top:0!important;width:100vw!important;'),'offline menu must pin the app root to the full viewport');
  assert.ok(ui.includes('#grV2:not(.match) #grOfflineHome{display:flex!important;position:fixed!important;inset:0!important;left:0!important;right:0!important;top:0!important;bottom:0!important;width:100vw!important;'),'offline menu must be pinned directly to the full viewport');
  assert.match(ui,/const syncHome = \(\) => \{\s*const inMatch/);
  assert.ok(ui.includes("galrush:offline-restart-requested"),'returning home must request a clean offline app restart');
  assert.ok(ui.includes("window.location.reload()"),'production return-to-home path must reload the WebView');
  assert.ok(ui.includes("root.classList.add('gr-modal-host')"),'offline modal host stacking layer is missing');
  assert.match(ui,/#grV2 #g2-modal\{position:fixed!important;z-index:2147483647!important/);
});

test('AI engine uses bounded tactical lookahead with mobile-safe limits', () => {
  const ai=read('public/gal-rush-ai-2.4.js');
  assert.match(ai,/generateActions\('cpu'\)/);
  assert.match(ai,/simulateAction\('cpu',\s*candidate\.action/);
  assert.match(ai,/lookahead: 0/);
  assert.match(ai,/lookahead: 1/);
  assert.match(ai,/lookahead: 2/);
  assert.match(ai,/lookahead: 3/);
  assert.match(ai,/replies: 4/);
  assert.ok(!ai.includes('simulateAction(\'you\''),'AI must not recursively simulate the opponent reply.');
});

test('offline game runtime actually routes CPU decisions through the new AI module', () => {
  const attach = read('scripts/attach-v2.mjs');
  const runtime = read('scripts/restore-index.mjs');
  const ai = read('public/gal-rush-ai-2.4.js');

  assert.ok(attach.includes("'gal-rush-ai-2.4.js'"), 'offline script allowlist must retain the AI module');
  assert.ok(attach.includes("'<script src=\"./gal-rush-ai-2.4.js\" defer></script>'"), 'offline startup must load the AI module');
  assert.ok(runtime.includes('window.GALRUSH_AI_SEARCH?.choose?.({difficulty:roundDifficulty||\'normal\',generateActions,simulateAction,evaluatePosition})'), 'CPU turn must delegate to the new AI search module');
  assert.ok(ai.includes('host.GALRUSH_AI_SEARCH = Object.freeze({'), 'AI search module must expose the expected runtime API');
  assert.ok(runtime.includes('return searched;'), 'game runtime must use the selected AI action when available');
});

test('Android RuStore package has the 3.9.0 release identity, offline permissions and no production ad app id', () => {
  const debug=read('.github/workflows/android-offline-test.yml');
  const release=read('.github/workflows/android-release.yml');
  for(const source of [debug,release]) {
    assert.match(source,/GALRUSH_OFFLINE_BUILD:\s*'true'/);
    assert.match(source,/ANDROID_OFFLINE_BUILD:\s*'true'/);
    assert.ok(source.includes('check-android-offline-manifest.mjs'));
  }
  assert.match(debug,/ANDROID_VERSION_NAME:\s*'3\.9\.0'/);
  assert.match(debug,/ANDROID_VERSION_CODE:\s*'390'/);
  assert.match(debug,/gal-rush-3\.9\.0-russia-offline-test-apk/);
  assert.match(release,/ANDROID_VERSION_NAME:\s*'3\.9\.0'/);
  assert.match(release,/ANDROID_VERSION_CODE:\s*'390'/);
  const iconScript=read('scripts/apply-android-icon.py');
  assert.ok(iconScript.includes('gal_rush_launcher.png') && iconScript.includes('gal_rush_launcher_round.png'));
  assert.ok(release.includes('python3 scripts/apply-android-icon.py'));
  const android=read('scripts/configure-android.mjs');
  assert.ok(android.includes('android.permission.INTERNET'));
  assert.ok(android.includes('android.permission.ACCESS_NETWORK_STATE'));
  assert.ok(android.includes('tools:node="remove"'));

  assert.ok(android.includes('gal_rush_splash_background'));
  assert.ok(android.includes('windowSplashScreenBackground'));
  assert.ok(android.includes('GAL_RUSH_BOOT_BACKGROUND'));
  const browserTest=read('scripts/test-offline-menu-browser.mjs');
  assert.ok(browserTest.includes('Pressing PLAY after returning from a match did not reopen the mode menu.') && browserTest.includes('The offline progress screen did not render all achievements.'));

  assert.match(debug,/gal-rush-3\.9\.0-russia-offline-test-apk/);
  assert.match(release,/gal-rush-3\.9\.0-russia-offline-android-release/);
});

test('offline progress stores finished match statistics and achievements locally', () => {
  const progress=read('public/gal-rush-offline-progress-3.9.0.js');
  const menu=read('public/gal-rush-offline-menu-3.8.0.js');
  const runtime=read('scripts/restore-index.mjs');
  for(const token of ['localStorage.getItem(STORAGE_KEY)','localStorage.setItem(STORAGE_KEY','recordResult','getAchievements','first_match','first_win','expert_win','five_wins','ten_matches']) {
    assert.ok(progress.includes(token),'offline progress module is missing '+token);
  }
  assert.ok(!progress.includes('fetch(') && !progress.includes('XMLHttpRequest') && !progress.includes('WebSocket'),'offline progress must not use network APIs');
  assert.ok(menu.includes('data-offline-progress'),'offline menus must expose the progress screen');
  assert.ok(menu.includes('startDailyChallenge: (level, id) =>'),'offline menu must launch a daily challenge at its required difficulty');
  const daily=read('public/gal-rush-daily-challenge-4.0.0.js');
  for(const token of ['getToday','activate:id','getActiveId','data-gr-daily-open','ПРИНЯТЬ ВЫЗОВ','150','startDailyChallenge']) assert.ok(daily.includes(token),'daily challenge module is missing '+token);
  assert.ok(progress.includes('rankForXP') && progress.includes('dailyBestStreak') && progress.includes('xp_1000'),'offline progress must include XP ranks and daily streaks');
  assert.ok(runtime.includes('window.GALRUSH_OFFLINE_PROGRESS?.recordResult?.({winner:who,mode:gameMode,difficulty:roundDifficulty,endless:infiniteWallsMode,challengeId:window.GALRUSH_DAILY_CHALLENGE?.getActiveId?.()||null})'),'finished matches must be recorded by the game runtime with daily challenge context');
});

test('offline privacy policy accurately describes local-only data and no ads or payments', () => {
  const policy=read('public/privacy-policy-russia-offline.html');
  for(const token of ['GAL RUSH Russia Offline','не содержит регистрации','не запрашивает доступ к интернету','нет рекламы и платных покупок','сохраняться во внутреннем хранилище']) {
    assert.ok(policy.includes(token),'offline privacy statement missing: '+token);
  }
});


test('browser preview and Android APK use the exact same offline game runtime', () => {
  const web = read('.github/workflows/web-build.yml');
  const android = read('.github/workflows/android-offline-test.yml');
  assert.match(web, /GALRUSH_OFFLINE_BUILD:\s*'true'/, 'browser preview must enable the same offline build mode as Android');
  assert.match(android, /GALRUSH_OFFLINE_BUILD:\s*'true'/, 'Android must enable the offline build mode');
  assert.ok(web.includes('npm run test:offline-browser'), 'browser preview must run the same offline browser E2E suite');
  assert.ok(android.includes('node scripts/test-offline-menu-browser.mjs'), 'Android build must run the offline browser E2E suite');
  assert.ok(!web.includes('npm run test:web-experience'), 'the separate web-only game implementation must not be used in the preview');
  assert.ok(!web.includes('prepare:gamemonetize'), 'the parity preview must not switch to a different ad-enabled package');
  const attach = read('scripts/attach-v2.mjs');
  const offlineScripts = attach.slice(attach.indexOf('const tags = offlineBuild ? ['), attach.indexOf('] : ['));
  for (const script of ['gal-rush-offline-menu-3.8.0.js','gal-rush-offline-progress-3.9.0.js','gal-rush-daily-challenge-4.0.0.js','gal-rush-duel-layout.js']) {
    assert.ok(offlineScripts.includes(script), 'shared browser and Android runtime is missing ' + script);
  }
});
