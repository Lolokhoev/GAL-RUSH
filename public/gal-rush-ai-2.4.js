(() => {
'use strict';

const PROFILES = Object.freeze({
  easy: Object.freeze({ candidates: 4, replies: 0, counters: 0, random: true }),
  normal: Object.freeze({ candidates: 4, replies: 1, counters: 0, random: false }),
  hard: Object.freeze({ candidates: 6, replies: 2, counters: 0, random: false }),
  expert: Object.freeze({ candidates: 7, replies: 2, counters: 1, random: false })
});

function ordered(actions, direction) {
  return (Array.isArray(actions) ? actions : [])
    .filter(action => action && Number.isFinite(Number(action.score)))
    .slice()
    .sort((a, b) => direction * (Number(b.score) - Number(a.score)));
}

function personalityBias(action) {
  const style = typeof window !== 'undefined' ? window.GALRUSH_AI_PERSONALITY : 'balanced';
  if (style === 'aggressive' && action?.type === 'move') return 2.5;
  if (style === 'defensive' && action?.type === 'wall') return 2.5;
  if (style === 'tactical' && action?.type === 'wall') return 1.1;
  return 0;
}

function choose(options = {}) {
  const generateActions = options.generateActions;
  const simulateAction = options.simulateAction;
  const evaluatePosition = options.evaluatePosition;
  const difficulty = PROFILES[options.difficulty] ? options.difficulty : 'normal';
  const random = typeof options.random === 'function' ? options.random : Math.random;

  if (typeof generateActions !== 'function' ||
      typeof simulateAction !== 'function' ||
      typeof evaluatePosition !== 'function') return null;

  const profile = PROFILES[difficulty];
  const candidates = ordered(generateActions('cpu'), 1);
  if (!candidates.length) return null;

  if (profile.random) {
    const pool = candidates.slice(0, Math.min(profile.candidates, candidates.length));
    const index = Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)));
    return pool[index] || candidates[0];
  }

  let bestAction = null;
  let bestScore = -Infinity;

  for (const action of candidates.slice(0, profile.candidates)) {
    const responseScore = simulateAction('cpu', action, () => {
      const replies = ordered(generateActions('you'), -1)
        .slice(0, profile.replies);

      if (!replies.length) return evaluatePosition();

      const replyScores = replies.map(reply => simulateAction('you', reply, () => {
        if (!profile.counters) return evaluatePosition();
        const counters = ordered(generateActions('cpu'), 1)
          .slice(0, profile.counters);
        return counters.length
          ? Number(counters[0].score) * 0.78 + evaluatePosition() * 0.22
          : evaluatePosition();
      }));

      const worst = Math.min(...replyScores);
      const average = replyScores.reduce((sum, score) => sum + score, 0) / replyScores.length;
      return worst * 0.7 + average * 0.3;
    });

    const combined = Number(responseScore) * 0.82 + Number(action.score) * 0.18 + personalityBias(action);
    if (combined > bestScore) {
      bestScore = combined;
      bestAction = action;
    }
  }

  return bestAction || candidates[0];
}

const host = typeof window !== 'undefined' ? window : globalThis;
host.GALRUSH_AI_SEARCH = Object.freeze({
  choose,
  profiles: PROFILES
});
})();
