import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/gal-rush-ai-2.4.js';

const Search = globalThis.GALRUSH_AI_SEARCH || globalThis.window?.GALRUSH_AI_SEARCH;

function makeTree(tree) {
  let node = 'root';
  return {
    generateActions(owner) {
      return (tree[node]?.[owner] || []).map(action => ({ ...action }));
    },
    simulateAction(owner, action, callback) {
      const before = node;
      node = action.next;
      try { return callback(); }
      finally { node = before; }
    },
    evaluatePosition() {
      return Number(tree[node]?.value || 0);
    }
  };
}

test('normal difficulty rejects a greedy move that loses to one reply', () => {
  const game = makeTree({
    root: { cpu: [
      { id: 'greedy', type: 'move', score: 12, next: 'greedy' },
      { id: 'safe', type: 'move', score: 7, next: 'safe' }
    ] },
    greedy: { you: [{ id: 'punish', score: -60, next: 'punished' }] },
    punished: { value: -60 },
    safe: { you: [{ id: 'reply', score: 2, next: 'safe-end' }] },
    'safe-end': { value: 2 }
  });

  const selected = Search.choose({
    difficulty: 'normal',
    generateActions: game.generateActions,
    simulateAction: game.simulateAction,
    evaluatePosition: game.evaluatePosition
  });

  assert.equal(selected.id, 'safe');
});

test('expert difficulty searches a CPU counter-response after the opponent reply', () => {
  const tree = {
    root: { cpu: [
      { id: 'deep-trap', score: 10, next: 'deep-trap' },
      { id: 'shallow-safe', score: 8, next: 'shallow-safe' }
    ] },
    'deep-trap': { you: [{ id: 'reply-a', score: -30, next: 'after-a' }] },
    'after-a': { value: -30, cpu: [{ id: 'counter-a', score: 25, next: 'recovered' }] },
    recovered: { value: 25 },
    'shallow-safe': { you: [{ id: 'reply-b', score: -5, next: 'after-b' }] },
    'after-b': { value: -5, cpu: [{ id: 'counter-b', score: 0, next: 'still-safe' }] },
    'still-safe': { value: 0 }
  };

  const game = makeTree(tree);
  const inputs = {
    generateActions: game.generateActions,
    simulateAction: game.simulateAction,
    evaluatePosition: game.evaluatePosition
  };

  const hard = Search.choose({ ...inputs, difficulty: 'hard' });
  const expert = Search.choose({ ...inputs, difficulty: 'expert' });

  assert.equal(hard.id, 'shallow-safe');
  assert.equal(expert.id, 'deep-trap');
});

test('easy difficulty deliberately varies among its best four candidates', () => {
  const candidates = Array.from({ length: 7 }, (_, index) => ({
    id: 'candidate-' + index,
    score: 100 - index,
    next: 'end'
  }));
  const game = makeTree({ root: { cpu: candidates } });

  const selected = Search.choose({
    difficulty: 'easy',
    generateActions: game.generateActions,
    simulateAction: game.simulateAction,
    evaluatePosition: game.evaluatePosition,
    random: () => 0.99
  });

  assert.equal(selected.id, 'candidate-3');
});

test('search returns null when there are no legal actions', () => {
  const game = makeTree({ root: { cpu: [] } });
  assert.equal(Search.choose({
    difficulty: 'expert',
    generateActions: game.generateActions,
    simulateAction: game.simulateAction,
    evaluatePosition: game.evaluatePosition
  }), null);
});

test('difficulty profiles increase decision depth without unbounded branching', () => {
  assert.equal(Search.profiles.easy.replies, 0);
  assert.equal(Search.profiles.normal.replies, 1);
  assert.equal(Search.profiles.hard.replies, 1);
  assert.equal(Search.profiles.expert.candidates, 4);
  assert.equal(Search.profiles.expert.replies, 1);
  assert.equal(Search.profiles.expert.counters, 1);
});
