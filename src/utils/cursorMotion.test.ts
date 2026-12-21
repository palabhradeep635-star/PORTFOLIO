import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyCursorKind, stepExponentialFollow } from './cursorMotion';

test('stepExponentialFollow converges smoothly and produces identical progress across frame rates', () => {
  const start = { x: 0, y: 0 };
  const target = { x: 200, y: 100 };
  const lambda = 16;

  // Simulate 0.1s at 60Hz (6 steps) vs 120Hz (12 steps)
  let p60 = { ...start };
  for (let i = 0; i < 6; i += 1) {
    const step = stepExponentialFollow(p60, target, lambda, 1 / 60);
    p60 = { x: step.x, y: step.y };
  }

  let p120 = { ...start };
  for (let i = 0; i < 12; i += 1) {
    const step = stepExponentialFollow(p120, target, lambda, 1 / 120);
    p120 = { x: step.x, y: step.y };
  }

  assert.ok(Math.abs(p60.x - p120.x) < 0.01, `x drift too large: ${p60.x} vs ${p120.x}`);
  assert.ok(Math.abs(p60.y - p120.y) < 0.01, `y drift too large: ${p60.y} vs ${p120.y}`);
  assert.ok(p60.x > 140 && p60.x < 200);
});

test('stepExponentialFollow snaps cleanly and signals settled near target', () => {
  const res = stepExponentialFollow({ x: 99.95, y: 49.97 }, { x: 100, y: 50 }, 16, 1 / 60);
  assert.strictEqual(res.settled, true);
  assert.strictEqual(res.x, 100);
  assert.strictEqual(res.y, 50);
});

test('classifyCursorKind distinguishes text inputs, interactive controls, and default surface', () => {
  assert.strictEqual(classifyCursorKind({ tagName: 'INPUT', type: 'email' }), 'text');
  assert.strictEqual(classifyCursorKind({ tagName: 'TEXTAREA' }), 'text');
  assert.strictEqual(classifyCursorKind({ tagName: 'DIV', isContentEditable: true }), 'text');
  assert.strictEqual(classifyCursorKind({ tagName: 'INPUT', type: 'checkbox' }), 'default');
  assert.strictEqual(classifyCursorKind({ tagName: 'A' }), 'interactive');
  assert.strictEqual(classifyCursorKind({ tagName: 'SPAN', isInteractiveAncestor: true }), 'interactive');
  assert.strictEqual(classifyCursorKind({ tagName: 'DIV', role: 'tab' }), 'interactive');
  assert.strictEqual(classifyCursorKind({ tagName: 'P' }), 'default');
});
