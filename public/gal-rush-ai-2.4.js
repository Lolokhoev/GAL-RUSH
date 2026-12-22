(() => {
'use strict';

// The previous search recursively simulated several layers of moves and walls.
// On slower Android devices that synchronous tree search could block the UI.
// The engine already scores every legal action; choose from those scores once.
const PROFILES = Object.freeze({
  easy: Object.freeze({ candidates: 4, random: true }),
  normal: Object.freeze({ candidates: 3, random: true }),
  hard: Object.freeze({ candidates: 2, random: true }),
  expert: Object.freeze({ candidates: 1, random: false })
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
  const difficulty = PROFILES[options.difficulty] ? options.difficulty : 'normal';
  const random = typeof options.random === 'function' ? options.random : Math.random;
  if (typeof generateActions !== 'function') return null;

  // One legal-action evaluation per AI turn. Never recurse into simulated replies.
  const candidates = ordered(generateActions('cpu'));
  if (!candidates.length) return null;

  const profile = PROFILES[difficulty];
  const ranked = candidates.map(action => ({
    action,
    score: Number(action.score) + personalityBias(action)
  })).sort((a, b) => b.score - a.score);

  const pool = ranked.slice(0, Math.min(profile.candidates, ranked.length));
  if (profile.random && pool.length > 1) {
    const index = Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)));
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
