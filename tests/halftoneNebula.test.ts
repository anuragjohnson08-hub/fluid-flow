import test from 'node:test';
import assert from 'node:assert/strict';
import {
  driftPos,
  hexToRgb,
  layoutSparkles,
  mulberry32,
  pushSparkle,
  type Sparkle,
} from '../src/components/ui/halftone-nebula.tsx';

test('mulberry32 produces deterministic sequence for a given seed', () => {
  const a = mulberry32(11);
  const b = mulberry32(11);
  const seqA = [a(), a(), a(), a()];
  const seqB = [b(), b(), b(), b()];
  assert.deepEqual(seqA, seqB);
  for (const val of seqA) {
    assert.ok(val >= 0 && val < 1);
  }
});

test('layoutSparkles is deterministic, clamps count, and places hero sparkle in upper half', () => {
  const sky1 = layoutSparkles(11, 9);
  const sky2 = layoutSparkles(11, 9);
  assert.deepEqual(sky1, sky2);
  assert.equal(sky1.length, 9);
  assert.equal(sky1[0].user, false);
  assert.ok(sky1[0].y >= 0.58 && sky1[0].y <= 0.86);
  assert.equal(sky1[1].tint, 1);

  assert.equal(layoutSparkles(11, 99).length, 16);
  assert.equal(layoutSparkles(11, -3).length, 0);
});

test('pushSparkle evicts only oldest user sparkle when full and preserves seeded stars', () => {
  const seeded = layoutSparkles(11, 4);
  const makeUser = (x: number): Sparkle => ({
    x,
    y: 0.5,
    reach: 0.08,
    core: 0.01,
    tint: 0,
    phase: 0,
    born: x,
    user: true,
  });

  let list = pushSparkle(seeded, makeUser(0.1), 5);
  assert.equal(list.length, 5);
  list = pushSparkle(list, makeUser(0.9), 5);
  assert.equal(list.length, 5);
  assert.equal(list.filter((s) => !s.user).length, 4);
  assert.equal(list[4].x, 0.9);
  assert.equal(list.some((s) => s.user && s.x === 0.1), false);
});

test('hexToRgb parses 6-digit, 3-digit, and invalid hex colors safely', () => {
  const [r, g, b] = hexToRgb('#ff1f5a');
  assert.ok(Math.abs(r - 1) < 1e-6);
  assert.ok(Math.abs(g - 31 / 255) < 1e-6);
  assert.ok(Math.abs(b - 90 / 255) < 1e-6);

  assert.deepEqual(hexToRgb('#f0f'), [1, 0, 1]);
  assert.deepEqual(hexToRgb('not-a-color'), [0, 0, 0]);
});

test('driftPos stays bounded inside the viewport margin across time', () => {
  for (let t = 0; t <= 200; t += 7.5) {
    const [x, y] = driftPos(t);
    assert.ok(x >= 0.05 && x <= 0.95);
    assert.ok(y >= 0.05 && y <= 0.95);
  }
});
