import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/gal-rush-ai-2.4.js';

const Search = globalThis.GALRUSH_AI_SEARCH || globalThis.window?.GALRUSH_AI_SEARCH;

function makeActions(count = 8) {
  return Array.from({length:count}, (_, index) => ({
    id: 'action-' + index,
    type: index % 2 ? 'wall' : 'move',
    score: 100 - index
  }));
}

test('AI generates the initial legal action list once', () => {
  let generated = 0;
  const selected = Search.choose({
    difficulty: 'easy',
    generateActions(owner) { generated += 1; assert.equal(owner, 'cpu'); return makeActions(); },
    simulateAction() { throw new Error('easy mode must not search replies'); }
  });
  assert.ok(selected);
  assert.equal(generated, 1);
});

test('easy difficulty varies among the best four legal actions', () => {
  const selected = Search.choose({
    difficulty: 'easy',
    generateActions: () => makeActions(),
    random: () => 0.99
  });
  assert.equal(selected.id, 'action-3');
});

test('normal difficulty uses at most one simulated reply position', () => {
  let simulations = 0;
  let replyGenerations = 0;
  const selected = Search.choose({
    difficulty: 'normal',
    generateActions(owner) {
      if (owner === 'you') { replyGenerations += 1; return makeActions(3).map((a,i)=>({...a,score:20-i})); }
      return makeActions();
    },
    simulateAction(owner, action, evaluate) {
      simulations += 1;
      assert.equal(owner, 'cpu');
      return evaluate();
    },
    random: () => 0
  });
  assert.ok(selected);
  assert.equal(simulations, 1);
  assert.equal(replyGenerations, 1);
});

test('hard and expert use strictly bounded one-reply lookahead', () => {
  for (const [difficulty, expected] of [['hard',2],['expert',3]]) {
    let simulations = 0;
    Search.choose({
      difficulty,
      generateActions: owner => owner === 'cpu' ? makeActions() : makeActions(4),
      simulateAction(owner, action, evaluate) { simulations += 1; return evaluate(); },
      random: () => 0
    });
    assert.equal(simulations, expected);
  }
});

test('lookahead can reject an attractive move that allows a strong reply', () => {
  const selected = Search.choose({
    difficulty: 'hard',
    generateActions(owner) {
      if (owner === 'cpu') return [{id:'risky',score:100},{id:'safe',score:80}];
      return [{id:'punish',score:0}];
    },
    simulateAction(owner, action, evaluate) {
      return action.id === 'risky' ? -100 : evaluate();
    }
  });
  assert.equal(selected.id, 'safe');
});


test('null simulation result safely falls back to the immediate candidate score', () => {
  const selected = Search.choose({
    difficulty: 'hard',
    generateActions(owner) {
      return owner === 'cpu'
        ? [{id:'strong',score:100},{id:'weaker',score:80}]
        : [{id:'reply',score:0}];
    },
    simulateAction(owner, action, evaluate) {
      return action.id === 'strong' ? null : evaluate();
    }
  });
  assert.equal(selected.id, 'strong');
});


test('thrown simulation errors fall back to the immediate candidate score', () => {
  const selected = Search.choose({
    difficulty: 'hard',
    generateActions(owner) {
      return owner === 'cpu'
        ? [{id:'best',score:90},{id:'other',score:70}]
        : [{id:'reply',score:-20}];
    },
    simulateAction() {
      throw new Error('simulation unavailable');
    }
  });
  assert.equal(selected.id, 'best');
});

test('missing simulation support preserves normal legal-action selection', () => {
  const selected = Search.choose({
    difficulty: 'expert',
    generateActions: owner => owner === 'cpu' ? makeActions() : [],
    random: () => 0
  });
  assert.equal(selected.id, 'action-0');
});


test('invalid random samples safely select a valid candidate', () => {
  for (const random of [() => Number.NaN, () => -5, () => 5]) {
    const selected = Search.choose({
      difficulty: 'easy',
      generateActions: () => makeActions(),
      random
    });
    assert.ok(makeActions(4).some(action => action.id === selected.id));
  }
  const fallback = Search.choose({
    difficulty: 'easy',
    generateActions: () => makeActions(),
    random: () => Number.NaN
  });
  assert.equal(fallback.id, 'action-0');
});

test('search returns null when no legal action exists', () => {
  assert.equal(Search.choose({difficulty:'expert',generateActions:()=>[]}),null);
});

test('difficulty levels have explicit mobile-safe search limits', () => {
  assert.equal(Search.profiles.easy.lookahead,0);
  assert.equal(Search.profiles.normal.lookahead,1);
  assert.equal(Search.profiles.hard.lookahead,2);
  assert.equal(Search.profiles.expert.lookahead,3);
  assert.ok(Search.profiles.expert.replies <= 4);
});
