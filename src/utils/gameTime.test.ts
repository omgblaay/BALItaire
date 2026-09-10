import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elapsedGameSeconds } from './gameTime.ts';

test('a dealt game stays at zero regardless of time spent waiting', () => {
  assert.equal(elapsedGameSeconds(null, undefined, 300_000), 0);
});

test('elapsed time begins at the first move, excluding pre-move idle time', () => {
  const firstMoveAt = 300_000;
  assert.equal(elapsedGameSeconds(firstMoveAt, undefined, firstMoveAt), 0);
  assert.equal(elapsedGameSeconds(firstMoveAt, undefined, firstMoveAt + 2_999), 2);
});

test('victory time stays frozen for display and saved results', () => {
  assert.equal(elapsedGameSeconds(300_000, 345_678, 999_999), 45);
});

test('a fresh deal returns to zero and clock changes cannot produce negative times', () => {
  assert.equal(elapsedGameSeconds(null, undefined, 999_999), 0);
  assert.equal(elapsedGameSeconds(300_000, undefined, 299_000), 0);
});
