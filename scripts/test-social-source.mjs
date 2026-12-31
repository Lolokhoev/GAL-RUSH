import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('social client provides usernames, friends, invite rooms and in-game emoji reactions', () => {
  const ui = read('public/gal-rush-social-3.3.0.js');
  for (const token of ['GAL RUSH SOCIAL','ensure_social_profile','list_social_friends','send_friend_request',
    'create_online_room','join_online_room','submit_online_action','send_online_reaction',
    'data-grs-invite','data-grs-accept','😂','🥲','🤝','👍','🔥','🤭','🫣','💔','🫂','⏳','🤔','🤫','😡',
    'grsFloat','data-grs-open-friends','galrush:social-close','confirmExit','PENDING_USERNAME_KEY','data-grs-retry-backend','loadProfile()','backendState=\'error\'','ensure_social_profile','pending||null','function fixResultLayer()','board.style.visibility=\'hidden\'']) assert.ok(ui.includes(token), 'missing social feature: '+token);
});

test('online room runtime bridge starts a local engine and applies validated remote moves', () => {
  const restore=read('scripts/restore-index.mjs');
  assert.ok(restore.includes('startOnlineMatch(isHost=true)'));
  assert.ok(restore.includes('window.GALRUSH_SOCIAL?.refreshReactions?.();'));
  assert.ok(restore.includes('if(!isHost){const x=you.x,y=you.y;you.x=cpu.x;you.y=cpu.y;cpu.x=x;cpu.y=y;draw();updateTurnUI();}'));
  assert.ok(restore.includes('applyOnlineAction(action)'));
  assert.ok(restore.includes('setOnlineTurn(owner)'));
  assert.ok(restore.includes('GALRUSH_SOCIAL?.onLocalAction?.'));
  assert.ok(restore.includes('GALRUSH_SOCIAL?.finishMatch?.(who)'));
  assert.ok(restore.includes('GALRUSH_SOCIAL?.fixResultLayer?.()'));
});

test('social migration gates friendships, room actions and reactions behind authenticated RPCs', () => {
  const sql=read('supabase/migrations/20261223000000_galrush_social_online.sql');
  for(const token of ['enable row level security','security definer','security invoker','auth.uid()',
    'player_social_friendships','online_rooms','submit_online_action','finish_online_room',
    'send_online_reaction','supabase_realtime']) assert.ok(sql.toLowerCase().includes(token.toLowerCase()),'missing backend security feature: '+token);
  assert.ok(!sql.includes('grant insert, update, delete on public.online_rooms'));
});

test('real-money purchases are explicitly marked as coming soon', () => {
  const ui=read('public/gal-rush-competitive-3.2.0.js');
  const start=ui.indexOf('function paymentsMarkup()'),end=ui.indexOf('function render()',start);
  assert.ok(start>=0&&end>start);
  const markup=ui.slice(start,end);
  assert.ok(markup.includes('СКОРО'));
  assert.ok(!markup.includes('data-purchase='));
});

test('global modal manager elevates gameplay settings, club, competition and social dialogs', () => {
  const ui=read('public/gal-rush-overlays-3.4.0.js');
  for(const token of ["'#g2-modal','#grxHub','#gr32-modal','#grsModal'","z-index:2147483500","2147483600","gr-modal-host","window.GALRUSH_OVERLAYS"])
    assert.ok(ui.includes(token),'missing modal stacking rule: '+token);
});

test('account registration preserves the selected username while email confirmation is pending', () => {
  const ui=read('public/gal-rush-social-3.3.0.js');
  assert.ok(ui.includes("const PENDING_USERNAME_KEY='galrush_pending_username_v1'"));
  assert.ok(ui.includes("localStorage.setItem(PENDING_USERNAME_KEY,username)"));
  assert.ok(ui.includes("p_username:pending||null"));
  assert.ok(ui.includes('data-grs-retry-backend'));
  assert.ok(ui.includes('waitForBundledSupabase'));
});

test('Club settings are persisted and configure coordinate labels, compact UI and room exit confirmation', () => {
  const ui=read('public/gal-rush-expansion.js');
  for(const token of ['compactUI:false','showCoordinates:false','confirmExit:true',"hapticLevel:'light'",'updateCoordinatesOverlay','grxCoordinateOverlay','window.GALRUSH_SETTINGS','data-pref-select','data-action="competition"','data-action="season"','data-store-filter'])
    assert.ok(ui.includes(token),'missing functional setting or Club control: '+token);
  assert.ok(ui.includes('navigator.vibrate(duration)'));
  const social=read('public/gal-rush-social-3.3.0.js');
  assert.ok(social.includes("window.GALRUSH_SETTINGS?.get?.('confirmExit')!==false"));
});

test('real money products remain clearly disabled until a Russian payment provider is connected', () => {
  const store=read('public/gal-rush-expansion.js');
  assert.ok(store.includes('Премиум-предметы и наборы'));
  assert.ok(store.includes('Покупки за реальные деньги появятся после подключения российского платёжного сервиса.'));
  assert.ok(store.includes('Сейчас оплата отключена, списаний нет.'));
  assert.ok(!store.includes('data-purchase='));
});


test('Supabase authentication client is bundled locally and does not depend on runtime CDNs', () => {
  const pkg = JSON.parse(read('package.json'));
  const attach = read('scripts/attach-v2.mjs');
  const social = read('public/gal-rush-social-3.3.0.js');
  const bundled = read('src/supabase-browser.js');
  assert.equal(pkg.dependencies['@supabase/supabase-js'], '2.121.0');
  assert.ok(attach.includes('<script type="module" src="./src/supabase-browser.js"></script>'));
  assert.ok(bundled.includes("import { createClient } from '@supabase/supabase-js';"));
  assert.ok(bundled.includes('GALRUSH_SUPABASE_READY'));
  assert.ok(social.includes('waitForBundledSupabase'));
  assert.ok(!social.includes('https://cdn.jsdelivr.net/npm/@supabase/supabase-js'));
  assert.ok(!social.includes('https://unpkg.com/@supabase/supabase-js'));
  assert.ok(!attach.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js'));
});
