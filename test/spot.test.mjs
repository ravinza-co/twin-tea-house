// The Twin Tea House — engine tests. Run: node --test test/spot.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LEVELS, PANEL_W, PANEL_H } from '../game/src/scenes.js';
import {
  newGame, startLevel, clickPanel, useHint, tick, advance, retryLevel,
  foundCount, remainingCount, starsFor, LEVEL_SECONDS,
} from '../game/src/engine.js';

test('three levels, seven declared differences each, all inside the panel', () => {
  assert.equal(LEVELS.length, 3);
  for (const level of LEVELS) {
    assert.equal(level.diffs.length, 7, level.id);
    const labels = new Set();
    for (const diff of level.diffs) {
      assert.ok(diff.x >= 0 && diff.x <= PANEL_W, `${level.id} x in panel`);
      assert.ok(diff.y >= 0 && diff.y <= PANEL_H, `${level.id} y in panel`);
      assert.ok(diff.r >= 30, `${level.id} radius generous enough to click`);
      assert.ok(diff.label.length > 3, 'every difference is named');
      labels.add(diff.label);
    }
    assert.equal(labels.size, 7, 'labels are distinct');
  }
});

test('clicking a difference on either panel finds it and moves the counter', () => {
  const state = newGame();
  assert.equal(foundCount(state), 0);
  assert.equal(remainingCount(state), 7);
  const [first, second] = LEVELS[0].diffs;
  const a = clickPanel(state, 0, first.x, first.y);
  assert.equal(a.type, 'found');
  assert.equal(a.diff.label, first.label);
  const b = clickPanel(state, 1, second.x, second.y);
  assert.equal(b.type, 'found');
  assert.equal(foundCount(state), 2);
  assert.equal(remainingCount(state), 5);
  // Clicking an already-found difference does not double-count.
  const again = clickPanel(state, 0, first.x, first.y);
  assert.equal(again.type, 'miss');
  assert.equal(foundCount(state), 2);
});

test('a wrong click costs five seconds and breaks the streak', () => {
  const state = newGame();
  const first = LEVELS[0].diffs[0];
  clickPanel(state, 0, first.x, first.y);
  assert.equal(state.streak, 1);
  const before = state.timeLeft;
  const miss = clickPanel(state, 1, 300, 60); // empty wall between lanterns
  assert.equal(miss.type, 'miss');
  assert.equal(miss.penalty, 5);
  assert.equal(state.timeLeft, before - 5);
  assert.equal(state.streak, 0);
  assert.ok(state.miss, 'miss marker is recorded for the renderer');
});

test('streak points grow with consecutive finds', () => {
  const state = newGame();
  const points = LEVELS[0].diffs.slice(0, 4).map((d) => clickPanel(state, 0, d.x, d.y).points);
  assert.deepEqual(points, [100, 125, 150, 175]);
  assert.equal(state.score, 550);
  assert.equal(state.bestStreak, 4);
  assert.match(state.banner, /Found it/);
});

test('hints spend down, point at the oldest unfound difference, then stop', () => {
  const state = newGame();
  assert.equal(state.hintsLeft, 3);
  const first = useHint(state);
  assert.equal(first.label, LEVELS[0].diffs[0].label);
  assert.equal(state.hintIndex, 0);
  assert.equal(state.hintsLeft, 2);
  // Finding the hinted difference clears the ring.
  clickPanel(state, 0, first.x, first.y);
  assert.equal(state.hintIndex, -1);
  useHint(state);
  useHint(state);
  assert.equal(state.hintsLeft, 0);
  assert.equal(useHint(state), null, 'no hints left, no ring');
});

test('the timer runs down and time-up ends the level', () => {
  const state = newGame();
  assert.equal(state.timeLeft, LEVEL_SECONDS);
  tick(state, 10);
  assert.equal(state.timeLeft, LEVEL_SECONDS - 10);
  assert.equal(state.status, 'playing');
  tick(state, LEVEL_SECONDS);
  assert.equal(state.timeLeft, 0);
  assert.equal(state.status, 'timeup');
  // Clicks after time-up are ignored; advance retries the level.
  assert.equal(clickPanel(state, 0, 133, 153).type, 'ignored');
  advance(state);
  assert.equal(state.status, 'playing');
  assert.equal(state.timeLeft, LEVEL_SECONDS);
  assert.equal(foundCount(state), 0);
});

test('clearing a level banks a time bonus and advances with score kept', () => {
  const state = newGame();
  state.timeLeft = 61;
  let last;
  for (const d of LEVELS[0].diffs) last = clickPanel(state, 1, d.x, d.y);
  assert.equal(state.status, 'cleared');
  assert.equal(last.bonus, 122);
  const scoreAfterClear = state.score;
  advance(state);
  assert.equal(state.levelIndex, 1);
  assert.equal(state.status, 'playing');
  assert.equal(state.score, scoreAfterClear);
  assert.equal(state.hintsLeft, 3, 'hints refill each level');
});

test('a full three-level win earns stars and can play again', () => {
  const state = newGame();
  for (let level = 0; level < 3; level++) {
    assert.equal(state.levelIndex, level);
    for (const d of LEVELS[level].diffs) clickPanel(state, level % 2, d.x, d.y);
    if (level < 2) {
      assert.equal(state.status, 'cleared');
      advance(state);
    }
  }
  assert.equal(state.status, 'won');
  assert.equal(foundCount(state), 7);
  assert.ok(state.score >= 3200, `perfect run scores ${state.score}`);
  assert.equal(starsFor(state.score), 3);
  assert.equal(starsFor(2500), 2);
  assert.equal(starsFor(1600), 1);
  assert.equal(starsFor(400), 0);
  advance(state);
  assert.equal(state.levelIndex, 0);
  assert.equal(state.score, 0);
  assert.equal(state.status, 'playing');
});

test('retrying a level restores the score it started with', () => {
  const state = newGame();
  startLevel(state, 1, { keepScore: false });
  state.score = 900;
  state.levelStartScore = 900;
  const d = LEVELS[1].diffs[0];
  clickPanel(state, 0, d.x, d.y);
  assert.ok(state.score > 900);
  retryLevel(state);
  assert.equal(state.score, 900);
  assert.equal(foundCount(state), 0);
  assert.equal(state.levelIndex, 1);
});
