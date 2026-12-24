import assert from 'node:assert/strict';
import {childrenBuilt,childrenPose,CHILDREN_BUILD_SECONDS,CHILDREN_BUILD_FRAMES,CHILDREN_WAVE_FRAMES,CHILDREN_ATLAS_COLUMNS,CHILDREN_ATLAS_ROWS} from '../src/components/frostChildrenTimeline';
assert.equal(childrenPose(0,false),0);
for(let i=1;i<CHILDREN_BUILD_FRAMES;i++) {
  const time=(i+.01)/12;
  assert.equal(childrenPose(time,false),i);
  assert.equal(childrenPose(time,false,4),i,'gift animation must not skip construction');
  assert.equal(childrenBuilt(time),false);
}
const complete=CHILDREN_BUILD_FRAMES-1;
assert.equal(childrenPose(0,true),complete);
assert.equal(childrenBuilt(CHILDREN_BUILD_SECONDS),true);
assert.equal(childrenPose(CHILDREN_BUILD_SECONDS,false),CHILDREN_BUILD_FRAMES);
assert.equal(childrenPose(CHILDREN_BUILD_SECONDS+2,false),complete);
assert.equal(childrenPose(CHILDREN_BUILD_SECONDS+4,false,.5),CHILDREN_BUILD_FRAMES+6);
assert.equal(childrenPose(CHILDREN_BUILD_SECONDS+9,false),CHILDREN_BUILD_FRAMES);
assert.ok(CHILDREN_ATLAS_COLUMNS*CHILDREN_ATLAS_ROWS>=CHILDREN_BUILD_FRAMES+CHILDREN_WAVE_FRAMES);
console.log('Continuous 84-frame build, 18-frame wave, gift gating and reduced-motion tests passed.');
