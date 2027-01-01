import assert from 'node:assert/strict';
import {bucketLoadShape,LEFT_FACING_FRAME,shouldUnload,turnaroundMotion,TURN_SECONDS} from '../src/components/tractorRouteMotion';
import {tractorDumpMotion,mechanicalRelease} from '../src/components/tractorDumpMotion';
import {TRACTOR_TURN_ATLAS as turnAtlas} from '../src/components/tractorTurnAtlas';
import {TRACTOR_DUMP_ATLAS as dumpAtlas} from '../src/components/tractorDumpAtlas';
assert.ok(shouldUnload(false,true));assert.ok(shouldUnload(true,false));assert.equal(shouldUnload(false,false),false);
assert.equal(turnAtlas.poses.length,22);assert.ok(turnAtlas.poses[0].front[0]>0);assert.ok(turnAtlas.poses[LEFT_FACING_FRAME].front[0]<0);
for(const heading of [1,-1] as const){
  const origin=heading===1?80:20,start=12,end=88,width=30;
  let prior=turnaroundMotion(0,heading,origin,width,start,end);
  for(let i=1;i<=Math.ceil(TURN_SECONDS*60);i++){
    const p=Math.min(1,i/(TURN_SECONDS*60)),m=turnaroundMotion(p,heading,origin,width,start,end);
    assert.ok((m.frame-prior.frame)*heading>=-1e-8);
    assert.ok(m.x>=start&&m.x<=end);
    assert.ok(Math.abs(m.x-prior.x)<.65); // compact arc, no teleport
    if(!m.finished)assert.equal(m.heading,heading);
    else {assert.equal(m.heading,-heading);assert.ok(Math.abs(m.x-origin)<1e-8);}
    prior=m;
  }
}
for(const partial of [1,100,1500]){
 let heap=partial,previous=partial;
 for(let i=0;i<=240;i++){
  const m=tractorDumpMotion(i/240);heap-=mechanicalRelease(heap,partial,i/240);
  const frame=dumpAtlas.poses[Math.round(m.frame)].front;
  const lip={x:100+frame[0]*40,y:47+frame[1]*32};
  const shape=bucketLoadShape(heap,1500,lip,100,47,250,false,m.yaw);
  if(m.release===0){assert.equal(heap,partial);assert.ok(shape&&shape.height>0);}
  if(heap>.00001){assert.ok(shape&&shape.width>0&&Math.abs(shape.x-lip.x)<5);}
  else assert.equal(shape,null);
  assert.ok(heap<=previous+1e-8);previous=heap;
 }
 assert.ok(heap<1e-6);
}
console.log('Grounded 180° turns both ways; front-first return frames; partial edge unload and visible loaded bucket through yaw/tip verified.');
