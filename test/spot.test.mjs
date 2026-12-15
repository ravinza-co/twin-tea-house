// Local proof: every declared difference is clickable, the counter, hint,
// timer, streak scoring and level progression all behave.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  newGame, clickPanel, useHint, tick, advance,
  foundCount, remainingCount, starsFor,
} from '../game/src/engine.js';
import { SCENES, PANEL_W, PANEL_H } from '../game/src/scenes.js';

test('three levels, seven differences each, all inside the panel', () => {
  assert.equal(SCENES.length, 3);
  for (const scene of SCENES) {
    assert.equal(scene.differences.length, 7);
    for (const diff of scene.differences) {
      assert.ok(diff.x > 0 && diff.x < PANEL_W, `${scene.id} x`);
      assert.ok(diff.y > 0 && diff.y < PANEL_H, `${scene.id} y`);
      assert.ok(diff.r >= 30, `${scene.id} click radius`);
      assert.ok(diff.label.length > 5, `${scene.id} label`);
    }
  }
});

test('clicking a difference centre finds it and moves the counter', () => {
  const game = newGame();
  const diff = SCENES[0].differences[0];
  const result = clickPanel(game, diff.x, diff.y);
  assert.equal(result.kind, 'found');
  assert.equal(foundCount(game.level), 1);
  assert.equal(remainingCount(game.level), 6);
  assert.ok(game.score >= 100);
});

test('a wrong click costs five seconds and breaks the streak', () => {
  const game = newGame();
  const diff = SCENES[0].differences[1];
  clickPanel(game, diff.x, diff.y);
  assert.equal(game.streak, 1);
  const before = game.level.secondsLeft;
  const result = clickPanel(game, 300, 470);
  assert.equal(result.kind, 'miss');
  assert.equal(game.level.secondsLeft, before - 5);
  assert.equal(game.streak, 0);
  assert.equal(game.mistakes, 1);
});

test('streak finds pay growing points', () => {
  const game = newGame();
  const [a, b, c] = SCENES[0].differences;
  const p1 = clickPanel(game, a.x, a.y).points;
  const p2 = clickPanel(game, b.x, b.y).points;
  const p3 = clickPanel(game, c.x, c.y).points;
  assert.ok(p1 < p2 && p2 < p3);
});

test('hint spends one pill and points at an unfound difference', () => {
  const game = newGame();
  const result = useHint(game);
  assert.equal(result.kind, 'hint');
  assert.equal(game.level.hintsLeft, 2);
  assert.equal(game.level.found[result.index], false);
  useHint(game); useHint(game);
  assert.equal(useHint(game).kind, 'no-hints');
});

test('timer runs down and time-up fails the level', () => {
  const game = newGame();
  tick(game, 10);
  assert.equal(Math.round(game.level.secondsLeft), SCENES[0].seconds - 10);
  tick(game, 1000);
  assert.equal(game.level.failed, true);
  assert.equal(clickPanel(game, 100, 100).kind, 'locked');
});

test('clearing every level wins the game with stars', () => {
  const game = newGame();
  for (let level = 0; level < 3; level++) {
    for (const diff of SCENES[level].differences) {
      assert.equal(clickPanel(game, diff.x, diff.y).kind, 'found');
    }
    assert.equal(game.level.cleared, true);
    assert.equal(advance(game), true);
  }
  assert.equal(game.won, true);
  assert.equal(starsFor(game), 3);
  assert.ok(game.score > 2100);
});
