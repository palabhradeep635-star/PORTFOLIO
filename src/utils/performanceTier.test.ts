import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePerformanceTier } from './performanceTier';

test('resolvePerformanceTier returns low for reduced motion, saveData, or very low specs', () => {
  assert.strictEqual(resolvePerformanceTier({ prefersReducedMotion: true, hardwareConcurrency: 16, deviceMemory: 16 }), 'low');
  assert.strictEqual(resolvePerformanceTier({ saveData: true, hardwareConcurrency: 12 }), 'low');
  assert.strictEqual(resolvePerformanceTier({ hardwareConcurrency: 2, deviceMemory: 8 }), 'low');
  assert.strictEqual(resolvePerformanceTier({ hardwareConcurrency: 8, deviceMemory: 2 }), 'low');
});

test('resolvePerformanceTier returns balanced for mid-tier desktop and low for low-mid mobile', () => {
  assert.strictEqual(resolvePerformanceTier({ hardwareConcurrency: 4, deviceMemory: 4, isCoarsePointer: false }), 'balanced');
  assert.strictEqual(resolvePerformanceTier({ hardwareConcurrency: 4, deviceMemory: 4, isCoarsePointer: true }), 'low');
  assert.strictEqual(resolvePerformanceTier({ hardwareConcurrency: 6, deviceMemory: 6, isCoarsePointer: true }), 'balanced');
});

test('resolvePerformanceTier returns high for modern multi-core devices or unknown specs', () => {
  assert.strictEqual(resolvePerformanceTier({ hardwareConcurrency: 8, deviceMemory: 8, isCoarsePointer: false }), 'high');
  assert.strictEqual(resolvePerformanceTier({ hardwareConcurrency: 12, deviceMemory: 16 }), 'high');
  assert.strictEqual(resolvePerformanceTier({}), 'high');
});
