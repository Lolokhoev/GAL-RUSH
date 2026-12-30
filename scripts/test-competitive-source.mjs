import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('competitive center includes daily puzzles, quests, stats, replay and AI styles', () => {
  const ui = read('public/gal-rush-competitive-3.2.0.js');
  for (const token of [
    'ТАКТИЧЕСКАЯ ЗАДАЧА ДНЯ',
    'МИССИИ',
    'СТАТИСТИКА',
    'ПОВТОРЫ',
    'aiStyles',
    'recordAction',
    'recordResult',
    'claimQuest',
    'completePuzzle',
    'weekKey'
  ]) assert.ok(ui.includes(token), 'missing competitive feature token: ' + token);
});

test('match runtime emits move, wall and completed-match records', () => {
  const restore = read('scripts/restore-index.mjs');
  assert.ok(restore.includes("recordAction?.({type:'move',owner,to:cell,round})"));
  assert.ok(restore.includes("recordAction?.({type:'wall',owner,center,orientation,round})"));
  assert.ok(restore.includes('recordResult?.({winner:who,mode:gameMode,difficulty:roundDifficulty,endless:infiniteWallsMode})'));
});

test('AI personality setting only adds a small move or wall preference', () => {
  const ai = read('public/gal-rush-ai-2.4.js');
  assert.ok(ai.includes('function personalityBias(action)'));
  assert.ok(ai.includes("style === 'aggressive' && action?.type === 'move'"));
  assert.ok(ai.includes("style === 'defensive' && action?.type === 'wall'"));
  assert.ok(ai.includes('+ personalityBias(action)'));
});

test('browser exposes only a Supabase publishable key, never a service role key', () => {
  const config = read('public/gal-rush-backend-config.js');
  assert.ok(config.includes('sb_publishable_'));
  assert.ok(!config.includes('service_role'));
  assert.ok(!config.includes('sb_secret_'));
});

test('purchase UI and checkout endpoint require account-linked, fixed product keys', () => {
  const checkout = read('supabase/functions/galrush-checkout/index.ts');
  const webhook = read('supabase/functions/stripe-webhook/index.ts');
  const season = read('public/gal-rush-season-pass-3.1.0.js');
  assert.ok(checkout.includes('STRIPE_PRICE_NO_ADS'));
  assert.ok(checkout.includes('STRIPE_PRICE_SEASON_PASS'));
  assert.ok(checkout.includes('client_reference_id'));
  assert.ok(checkout.includes('product_price_not_configured'));
  assert.ok(webhook.includes('verifyStripeSignature'));
  assert.ok(webhook.includes('line_items'));
  assert.ok(webhook.includes('apply_stripe_entitlement'));
  assert.ok(season.includes("purchaseButtonMarkup('no_ads'"));
  assert.ok(season.includes("purchaseButtonMarkup('season_pass'"));
  assert.ok(season.includes("data-gr31-buy=\"'+productKey+'\""));
  assert.ok(season.includes("GALRUSH_PURCHASES?.purchase?.(key)"));
});
