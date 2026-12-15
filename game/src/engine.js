// Spot-the-difference engine: pure state, no canvas, no clock of its own.
// The renderer feeds it clicks and seconds; the tests feed it the same.

import { SCENES } from './scenes.js';

export const HINTS_PER_LEVEL = 3;
export const WRONG_CLICK_SECONDS = 5;
export const POINTS_PER_FIND = 100;

export function newGame() {
  return {
    levelIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsUsed: 0,
    finished: false,
    won: false,
    level: startLevel(0),
  };
}

export function startLevel(levelIndex) {
  const scene = SCENES[levelIndex];
  return {
    scene,
    found: scene.differences.map(() => false),
    secondsLeft: scene.seconds,
    hintsLeft: HINTS_PER_LEVEL,
    hintIndex: -1,
    hintSeconds: 0,
    lastMiss: null,
    cleared: false,
    failed: false,
  };
}

export function foundCount(level) {
  return level.found.filter(Boolean).length;
}

export function remainingCount(level) {
  return level.found.length - foundCount(level);
}

// A click in panel space (either twin). Returns what happened so the
// renderer can ring, buzz or celebrate without re-deriving the rules.
export function clickPanel(game, px, py) {
  const level = game.level;
  if (game.finished || level.cleared || level.failed) return { kind: 'locked' };
  let best = -1;
  let bestDist = Infinity;
  level.scene.differences.forEach((diff, i) => {
    if (level.found[i]) return;
    const dist = Math.hypot(px - diff.x, py - diff.y);
    if (dist <= diff.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best === -1) {
    game.mistakes += 1;
    game.streak = 0;
    level.secondsLeft = Math.max(0, level.secondsLeft - WRONG_CLICK_SECONDS);
    level.lastMiss = { x: px, y: py, seconds: 0.9 };
    if (level.secondsLeft <= 0) level.failed = true;
    return { kind: 'miss', secondsLost: WRONG_CLICK_SECONDS };
  }
  level.found[best] = true;
  if (level.hintIndex === best) { level.hintIndex = -1; level.hintSeconds = 0; }
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const points = POINTS_PER_FIND + (game.streak - 1) * 25;
  game.score += points;
  const cleared = remainingCount(level) === 0;
  if (cleared) {
    level.cleared = true;
    game.score += Math.ceil(level.secondsLeft) * 2; // time bonus
  }
  return { kind: 'found', index: best, points, cleared, label: level.scene.differences[best].label };
}

// Spend a hint: the oldest unfound difference pulses for a few seconds.
export function useHint(game) {
  const level = game.level;
  if (game.finished || level.cleared || level.failed) return { kind: 'locked' };
  if (level.hintsLeft <= 0) return { kind: 'no-hints' };
  const index = level.found.findIndex((f) => !f);
  if (index === -1) return { kind: 'locked' };
  level.hintsLeft -= 1;
  game.hintsUsed += 1;
  level.hintIndex = index;
  level.hintSeconds = 3.2;
  return { kind: 'hint', index, label: level.scene.differences[index].label };
}

export function tick(game, dt) {
  const level = game.level;
  if (game.finished || level.cleared || level.failed) return;
  level.secondsLeft = Math.max(0, level.secondsLeft - dt);
  if (level.hintSeconds > 0) {
    level.hintSeconds -= dt;
    if (level.hintSeconds <= 0) level.hintIndex = -1;
  }
  if (level.lastMiss) {
    level.lastMiss.seconds -= dt;
    if (level.lastMiss.seconds <= 0) level.lastMiss = null;
  }
  if (level.secondsLeft <= 0) level.failed = true;
}

// Move on after a cleared level; after the last one the game is won.
export function advance(game) {
  if (!game.level.cleared) return false;
  if (game.levelIndex >= SCENES.length - 1) {
    game.finished = true;
    game.won = true;
    return true;
  }
  game.levelIndex += 1;
  game.level = startLevel(game.levelIndex);
  game.streak = 0;
  return true;
}

export function retryLevel(game) {
  game.level = startLevel(game.levelIndex);
  game.streak = 0;
}

export function starsFor(game) {
  if (!game.won) return 0;
  if (game.mistakes <= 3 && game.hintsUsed <= 2) return 3;
  if (game.mistakes <= 8 && game.hintsUsed <= 5) return 2;
  return 1;
}
