(() => {
'use strict';

// A bounded one-reply lookahead makes stronger levels less predictable without
// restoring the old deep search that could stall lower-powered mobile devices.
const PROFILES = Object.freeze({
  easy: Object.freeze({ candidates: 4, random: true, lookahead: 0, replies: 0 }),
  normal: Object.freeze({ candidates: 3, random: true, lookahead: 1, replies: 3 }),
  hard: Object.freeze({ candidates: 3, random: false, lookahead: 2, replies: 3 }),
  expert: Object.freeze({ candidates: 4, random: false, lookahead: 3, replies: 4 })
});

function ordered(actions) {
  return (Array.isArray(actions) ? actions : [])
    .filter(action => action && Number.isFinite(Number(action.score)))
    .slice()
    .sort((a, b) => Number(b.score) - Number(a.score));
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
  const difficulty = PROFILES[options.difficulty] ? options.difficulty : 'normal';
  const random = typeof options.random === 'function' ? options.random : Math.random;
  if (typeof generateActions !== 'function') return null;

  const candidates = ordered(generateActions('cpu'));
  if (!candidates.length) return null;

  const profile = PROFILES[difficulty];
  const ranked = candidates.map(action => ({
    action,
    immediate: Number(action.score) + personalityBias(action)
  })).sort((a, b) => b.immediate - a.immediate);
  const pool = ranked.slice(0, Math.min(profile.candidates, ranked.length));

  // Easy remains intentionally forgiving. Other levels inspect only a small,
  // fixed number of candidate actions and the strongest opponent replies.
  if (profile.lookahead > 0 && typeof simulateAction === 'function') {
    for (const candidate of pool.slice(0, profile.lookahead)) {
      let worstReply = null;
      try {
        worstReply = simulateAction('cpu', candidate.action, () => {
          const replies = ordered(generateActions('you')).slice(0, profile.replies);
          if (!replies.length) return Number(candidate.action.score);
          return Math.min(...replies.map(reply => Number(reply.score)));
        });
      } catch {
        worstReply = null;
      }
      const hasReplyScore = worstReply !== null && worstReply !== undefined &&
        Number.isFinite(Number(worstReply));
      candidate.score = hasReplyScore
        ? candidate.immediate * 0.35 + Number(worstReply) * 0.65
        : candidate.immediate;
    }
  }

  pool.sort((a, b) => (Number.isFinite(b.score) ? b.score : b.immediate) -
    (Number.isFinite(a.score) ? a.score : a.immediate));
  if (profile.random && pool.length > 1) {
    const sample = Number(random());
    const normalized = Number.isFinite(sample) ? Math.min(1, Math.max(0, sample)) : 0;
    const index = Math.min(pool.length - 1, Math.floor(normalized * pool.length));
    return pool[index].action;
  }
  return pool[0]?.action || candidates[0];
}

const host = typeof window !== 'undefined' ? window : globalThis;
host.GALRUSH_AI_SEARCH = Object.freeze({
  choose,
  profiles: PROFILES
});
})();
