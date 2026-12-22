import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/gal-rush-ai-2.4.js';

const Search = globalThis.GALRUSH_AI_SEARCH || globalThis.window?.GALRUSH_AI_SEARCH;

function makeActions(count = 8) {
  return Array.from({length:count}, (_, index) => ({
    id: 'action-' + index,
    type: index % 2 ? 'wall' : 'move',
    score: 100 - index,
    next: 'unused'
  }));
}

test('AI scores legal actions once and never performs recursive simulated search', () => {
  let generated = 0;
  let simulated = 0;
  const actions = makeActions();
  const selected = Search.choose({
    difficulty: 'expert',
    generateActions(owner) { generated += 1; assert.equal(owner, 'cpu'); return actions; },
    simulateAction() { simulated += 1; throw new Error('recursive search must not run'); },
    evaluatePosition() { throw new Error('position search must not run'); }
  });
  assert.equal(selected.id, 'action-0');
  assert.equal(generated, 1);
  assert.equal(simulated, 0);
});

test('easy difficulty varies among the best four legal actions', () => {
  const selected = Search.choose({
    difficulty: 'easy',
    generateActions: () => makeActions(),
    simulateAction: () => { throw new Error('not used'); },
    evaluatePosition: () => { throw new Error('not used'); },
    random: () => 0.99
  });
  assert.equal(selected.id, 'action-3');
});

test('normal difficulty selects among the best three legal actions', () => {
  const selected = Search.choose({
    difficulty: 'normal',
    generateActions: () => makeActions(),
    random: () => 0.99
  });
  assert.equal(selected.id, 'action-2');
});

test('hard difficulty selects among the best two; expert selects the top action', () => {
  const actions = makeActions();
  const hard = Search.choose({difficulty:'hard',generateActions:()=>actions,random:()=>0.99});
  const expert = Search.choose({difficulty:'expert',generateActions:()=>actions,random:()=>0.99});
  assert.equal(hard.id,'action-1');
  assert.equal(expert.id,'action-0');
});

test('search returns null when no legal action exists', () => {
  assert.equal(Search.choose({difficulty:'expert',generateActions:()=>[]}),null);
});

test('difficulty levels have strictly bounded candidate pools', () => {
  assert.equal(Search.profiles.easy.candidates,4);
  assert.equal(Search.profiles.normal.candidates,3);
  assert.equal(Search.profiles.hard.candidates,2);
  assert.equal(Search.profiles.expert.candidates,1);
});
