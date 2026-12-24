import assert from 'node:assert/strict';
import { mechanicalRelease, tractorDumpMotion } from '../src/components/tractorDumpMotion';
import { TRACTOR_DUMP_ATLAS as atlas } from '../src/components/tractorDumpAtlas';
assert.equal(atlas.poses.length,21);
assert.equal(atlas.columns,7);
const a0=tractorDumpMotion(0),a1=tractorDumpMotion(1);
assert.equal(a0.frame,0);assert.equal(a0.release,0);assert.equal(a1.frame,0);assert.equal(a1.release,1);
assert.equal(tractorDumpMotion(.21).yaw,1);assert.equal(tractorDumpMotion(.21).tip,0);
assert.ok(tractorDumpMotion(.29).tip>0);
assert.equal(tractorDumpMotion(.29).release,0);
assert.equal(tractorDumpMotion(.65).release,1);
assert.equal(tractorDumpMotion(.82).tip,0);
assert.ok(atlas.poses[10].front[0]<atlas.poses[0].front[0]); // yaw narrows projected reach
assert.ok(atlas.poses[20].front[1]>atlas.poses[10].front[1]); // articulated lip moves down
for(let i=11;i<21;i++){
  // Only bucket rotates during this portion, so roof/cabin remains fixed.
  assert.deepEqual(atlas.poses[i].roofLeft,atlas.poses[10].roofLeft);
  assert.deepEqual(atlas.poses[i].roofRight,atlas.poses[10].roofRight);
}
for(const dt of [1/60,1/30,.1])for(const duration of [3.9,4.4]){
  let heap=1453.75,dumped=0,last=a0;
  for(let time=0;time<=duration+dt;time+=dt){
    const p=Math.min(1,time/duration),m=tractorDumpMotion(p),released=mechanicalRelease(heap,1453.75,p);
    assert.ok(m.frame>=0&&m.frame<=20&&m.tip>=0&&m.tip<=1&&m.yaw>=0&&m.yaw<=1);
    assert.ok(Math.abs(last.frame-m.frame)<3,'no cheap transform jump between samples');
    assert.ok(m.release>=last.release-1e-10);
    if(released>1e-7){assert.equal(m.yaw,1);assert.ok(m.tip>0);}
    heap-=released;dumped+=released;last=m;
  }
  assert.ok(heap<1e-7);assert.ok(Math.abs(dumped-1453.75)<1e-6);
}
console.log('Mechanical dump: 21 genuine frames, gradual yaw/tip/lift/return, release only during lowered blade, load conserved at 10/30/60fps.');
