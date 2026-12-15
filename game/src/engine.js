// The Twin Tea House — pure game state. No DOM, no canvas: the renderer
// reads this state, the tests drive it directly.
//
// Rules: three levels, seven differences each, 150 seconds per level.
// A find scores 100 plus 25 per streak step; a wrong click costs five
// seconds and breaks the streak; three hints per level point at the oldest
// unfound difference; clearing a level banks two points per second left.

import { LEVELS } from './scenes.js';

export const LEVEL_SECONDS = 150;
export const HINTS_PER_LEVEL = 3;
export const MISS_PENALTY_SECONDS = 5;
export const HINT_PULSE_SECONDS = 3.2;

export function newGame() {
  const state = {
    levelIndex: 0,
    status: 'playing', // playing | cleared | timeup | won
    score: 0,
    levelStartScore: 0,
    streak: 0,
    bestStreak: 0,
    found: [],
    hintsLeft: HINTS_PER_LEVEL,
    hintIndex: -1,
    hintTtl: 0,
    timeLeft: LEVEL_SECONDS,
    miss: null, // { panel, x, y, ttl }
    banner: '',
    lastBonus: 0,
    lastPoints: 0,
  };
  startLevel(state, 0, { keepScore: false });
  return state;
}

export function startLevel(state, levelIndex, { keepScore = true } = {}) {
  state.levelIndex = levelIndex;
  state.status = 'playing';
  if (!keepScore) state.score = 0;
  state.levelStartScore = state.score;
  state.streak = 0;
  state.found = LEVELS[levelIndex].diffs.map(() => false);
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintIndex = -1;
  state.hintTtl = 0;
  state.timeLeft = LEVEL_SECONDS;
  state.miss = null;
  state.lastBonus = 0;
  state.lastPoints = 0;
  state.banner = LEVELS[levelIndex].brief;
  return state;
}

export function levelOf(state) {
  return LEVELS[state.levelIndex];
}

export function foundCount(state) {
  return state.found.filter(Boolean).length;
}

export function remainingCount(state) {
  return state.found.length - foundCount(state);
}

export function starsFor(score) {
  if (score >= 3200) return 3;
  if (score >= 2400) return 2;
  if (score >= 1500) return 1;
  return 0;
}

// Click in panel design space (600x500). `panel` is 0 for the original,
// 1 for the twin — either panel counts, the differences live in both.
export function clickPanel(state, panel, x, y) {
  if (state.status !== 'playing') return { type: 'ignored' };
  const diffs = levelOf(state).diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((diff, i) => {
    if (state.found[i]) return;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });

  if (best === -1) {
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - MISS_PENALTY_SECONDS);
    state.miss = { panel, x, y, ttl: 0.9 };
    state.banner = `Not there — minus ${MISS_PENALTY_SECONDS} seconds.`;
    if (state.timeLeft <= 0) {
      state.status = 'timeup';
      state.banner = 'Time up.';
    }
    return { type: 'miss', penalty: MISS_PENALTY_SECONDS };
  }

  state.found[best] = true;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = 100 + (state.streak - 1) * 25;
  state.lastPoints = points;
  state.score += points;
  if (state.hintIndex === best) {
    state.hintIndex = -1;
    state.hintTtl = 0;
  }
  state.miss = null;
  const diff = diffs[best];
  state.banner = `Found it — ${diff.label}. +${points}`;

  let bonus = 0;
  if (remainingCount(state) === 0) {
    bonus = Math.ceil(state.timeLeft) * 2;
    state.lastBonus = bonus;
    state.score += bonus;
    state.status = state.levelIndex === LEVELS.length - 1 ? 'won' : 'cleared';
    state.banner = state.status === 'won'
      ? 'Every twin matched. The tea house is at peace.'
      : `Level clear — time bonus +${bonus}.`;
  }
  return { type: 'found', index: best, diff, points, bonus };
}

// Spend a hint: it pulses on the oldest unfound difference for a few
// seconds. Returns the difference it points at, or null when no hint can
// be spent (none left, level over, or nothing left to find).
export function useHint(state) {
  if (state.status !== 'playing' || state.hintsLeft <= 0) return null;
  const index = state.found.findIndex((f) => !f);
  if (index === -1) return null;
  state.hintsLeft -= 1;
  state.hintIndex = index;
  state.hintTtl = HINT_PULSE_SECONDS;
  state.banner = 'The pink ring knows something…';
  return levelOf(state).diffs[index];
}

export function tick(state, dt) {
  if (state.hintTtl > 0) {
    state.hintTtl = Math.max(0, state.hintTtl - dt);
    if (state.hintTtl === 0) state.hintIndex = -1;
  }
  if (state.miss) {
    state.miss.ttl -= dt;
    if (state.miss.ttl <= 0) state.miss = null;
  }
  if (state.status !== 'playing') return state;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    state.status = 'timeup';
    state.banner = 'Time up.';
  }
  return state;
}

// Enter / button: cleared -> next level, timeup -> retry, won -> new game.
export function advance(state) {
  if (state.status === 'cleared') {
    return startLevel(state, state.levelIndex + 1, { keepScore: true });
  }
  if (state.status === 'timeup') return retryLevel(state);
  if (state.status === 'won') {
    const fresh = newGame();
    Object.assign(state, fresh);
    return state;
  }
  return state;
}

export function retryLevel(state) {
  state.score = state.levelStartScore;
  return startLevel(state, state.levelIndex, { keepScore: true });
}
