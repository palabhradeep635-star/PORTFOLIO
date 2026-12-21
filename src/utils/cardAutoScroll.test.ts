import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNextCardSnapTarget,
  computeSequentialCardStep,
  findClosestCardIndex
} from './cardAutoScroll';

test('computeNextCardSnapTarget steps forward one card at a time and wraps at the end', () => {
  const offsets = [0, 320, 640, 960, 1280];
  const maxScroll = 960;

  // At card 0 -> moves to card 1 (320)
  assert.deepEqual(computeNextCardSnapTarget(0, offsets, maxScroll, 1), {
    targetIndex: 1,
    targetScrollLeft: 320,
    wrapped: false
  });

  // Slightly off-snap at 318 -> still advances to card 2 (640), not re-snapping to 320
  assert.deepEqual(computeNextCardSnapTarget(318, offsets, maxScroll, 1), {
    targetIndex: 2,
    targetScrollLeft: 640,
    wrapped: false
  });

  // At 640 -> moves to clamped maxScroll (960)
  assert.deepEqual(computeNextCardSnapTarget(640, offsets, maxScroll, 1), {
    targetIndex: 3,
    targetScrollLeft: 960,
    wrapped: false
  });

  // At end (960) -> wraps smoothly back to card 0 (0)
  assert.deepEqual(computeNextCardSnapTarget(960, offsets, maxScroll, 1), {
    targetIndex: 0,
    targetScrollLeft: 0,
    wrapped: true
  });
});

test('computeNextCardSnapTarget steps backward cleanly', () => {
  const offsets = [0, 320, 640, 960];
  const maxScroll = 960;

  assert.deepEqual(computeNextCardSnapTarget(640, offsets, maxScroll, -1), {
    targetIndex: 1,
    targetScrollLeft: 320,
    wrapped: false
  });

  assert.deepEqual(computeNextCardSnapTarget(0, offsets, maxScroll, -1), {
    targetIndex: 3,
    targetScrollLeft: 960,
    wrapped: true
  });
});

test('computeNextCardSnapTarget returns null for non-scrollable or empty tracks', () => {
  assert.equal(computeNextCardSnapTarget(0, [0, 300], 0, 1), null);
  assert.equal(computeNextCardSnapTarget(0, [], 500, 1), null);
});

test('computeNextCardSnapTarget wraps cleanly instead of micro-nudging near maxScroll', () => {
  const offsets = [0, 338, 677, 1015, 1354, 1692, 2030];
  const maxScroll = 1030;

  assert.deepEqual(computeNextCardSnapTarget(1015, offsets, maxScroll, 1), {
    targetIndex: 0,
    targetScrollLeft: 0,
    wrapped: true
  });
});

test('findClosestCardIndex finds nearest card offset', () => {
  const offsets = [0, 320, 640, 960];
  assert.equal(findClosestCardIndex(10, offsets), 0);
  assert.equal(findClosestCardIndex(310, offsets), 1);
  assert.equal(findClosestCardIndex(500, offsets), 2);
  assert.equal(findClosestCardIndex(950, offsets), 3);
});

test('computeSequentialCardStep advances through every card until the last card and then stops', () => {
  const offsets = [0, 338, 677, 1015, 1354, 1692, 2030];
  const maxScroll = 1030;

  assert.deepEqual(computeSequentialCardStep(0, offsets, maxScroll), {
    nextIndex: 1,
    targetScrollLeft: 338,
    isLast: false
  });
  assert.deepEqual(computeSequentialCardStep(2, offsets, maxScroll), {
    nextIndex: 3,
    targetScrollLeft: 1015,
    isLast: false
  });
  assert.deepEqual(computeSequentialCardStep(3, offsets, maxScroll), {
    nextIndex: 4,
    targetScrollLeft: 1030,
    isLast: false
  });
  assert.deepEqual(computeSequentialCardStep(4, offsets, maxScroll), {
    nextIndex: 5,
    targetScrollLeft: 1030,
    isLast: false
  });
  assert.deepEqual(computeSequentialCardStep(5, offsets, maxScroll), {
    nextIndex: 6,
    targetScrollLeft: 1030,
    isLast: true
  });
  assert.equal(computeSequentialCardStep(6, offsets, maxScroll), null);
  assert.equal(computeSequentialCardStep(0, [], maxScroll), null);
});
