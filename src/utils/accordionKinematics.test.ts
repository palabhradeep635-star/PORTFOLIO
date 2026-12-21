import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLinkedAccordionPoses } from './accordionKinematics';

test('computeLinkedAccordionPoses returns exact flat rest poses at 0 degrees', () => {
  const widths: [number, number, number, number] = [140, 145, 130, 125];
  const wordGap = 32;
  const restLeft: [number, number, number, number] = [
    0,
    140,
    285,
    285 + 130 + wordGap
  ];

  const poses = computeLinkedAccordionPoses([0, 0, 0, 0], restLeft, widths, wordGap);
  for (const pose of poses) {
    assert.ok(Math.abs(pose.dx) < 1e-6);
    assert.ok(Math.abs(pose.z) < 1e-6);
    assert.equal(pose.rotateY, 0);
    assert.equal(pose.shadeOpacity, 0);
    assert.equal(pose.lightOpacity, 0);
  }
});

test('computeLinkedAccordionPoses keeps word gap tethered to block 2 so block 3 never slices into block 2', () => {
  const widths: [number, number, number, number] = [140, 145, 130, 125];
  const wordGap = 32;
  const restLeft: [number, number, number, number] = [
    0,
    140,
    285,
    285 + 130 + wordGap
  ];

  // Block 3 folded to 90° while block 2 is still completely flat at 0°
  const poses = computeLinkedAccordionPoses([0, 0, 0, 90], restLeft, widths, wordGap);
  // Block 3 left hinge MUST stay cleanly at restLeft[3] (dx === 0), NOT pull left into block 2!
  assert.ok(Math.abs(poses[3].dx) < 1e-6);
  assert.ok(Math.abs(poses[3].z) < 1e-6);
  assert.equal(poses[3].rotateY, -90);
});

test('computeLinkedAccordionPoses collapses all panels edge-on to x = 0 at 90 degrees', () => {
  const widths: [number, number, number, number] = [140, 145, 130, 125];
  const wordGap = 32;
  const restLeft: [number, number, number, number] = [
    0,
    140,
    285,
    285 + 130 + wordGap
  ];

  const poses = computeLinkedAccordionPoses([90, 90, 90, 90], restLeft, widths, wordGap);
  for (let i = 0; i < 4; i += 1) {
    // At 90°, every block's rendered X edge aligns tightly to 0
    assert.ok(Math.abs(restLeft[i] + poses[i].dx) < 1e-5);
  }
  assert.equal(poses[0].rotateY, 90);
  assert.equal(poses[1].rotateY, -90);
  assert.equal(poses[2].rotateY, 90);
  assert.equal(poses[3].rotateY, -90);
});
