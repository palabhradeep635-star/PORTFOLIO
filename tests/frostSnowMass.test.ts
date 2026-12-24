import assert from 'node:assert/strict';
import { accumulateSnow, advancePlough, advanceReverse, distanceToCapacity, ploughCapacity, releaseBucket, resampleMass, reverseTargetAfterDump, snowRenderDepth, sweepSnow } from '../src/components/frostSnowMass';
const sum=(a:Float64Array)=>a.reduce((a,b)=>a+b,0);
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-5*Math.max(1,Math.abs(a),Math.abs(b)), `${a} != ${b}`);

// Hours of untouched accumulation keep adding true mass; the glass-rim depiction stays bounded.
const packed=new Float64Array(6), profile=new Float32Array(6).fill(1);
for(let i=0;i<7200;i++)accumulateSnow(packed,profile,5,1);
const twoHours=sum(packed);
for(let i=0;i<7200;i++)accumulateSnow(packed,profile,5,1);
close(sum(packed),twoHours*2);
assert.ok(snowRenderDepth(packed[2],5,6.5)<=6.5);
assert.ok(snowRenderDepth(20,5,6.5)>snowRenderDepth(5,5,6.5));
close(sum(resampleMass(packed,63)),sum(packed));close(sum(resampleMass(packed,2)),sum(packed));

// A single deep cell may fill the blade without deleting surplus.
const deep=new Float64Array([0,0,900,0]), cap=ploughCapacity(20);
const estimated=distanceToCapacity(deep,5,8,cap,10);
assert.equal(estimated,2);
const pickup=sweepSnow(deep,5,0,20,8,0,cap);
assert.equal(pickup.full,true);close(pickup.collected,cap);
assert.equal(pickup.x,2);close(deep[2],900-cap);

for (const lane of [80, 180, 400, 820]) for(const initiallyDense of [false,true]){
  const width=lane<560?16:20, mobile=lane<560, capacity=ploughCapacity(width), start=Math.min(lane*.27,width*1.35+6), end=lane-width*.47-1;
  const field = new Float64Array(Math.ceil(lane/5)+1).fill(initiallyDense?35:0.8);
  const step=lane/(field.length-1), profile=new Float32Array(field.length).fill(.55);
  const initial=sum(field);let added=0,dumped=0,heap=0,x=start,v=0,load=0,age=0,dumps=0,reversals=0,mid=0,returnTo=start,furthest=start,phase:'forward'|'dump'|'reverse'='forward';
  for(let i=0;i<60*300;i++){
    const dt=1/60;added+=accumulateSnow(field,profile,step,dt);
    if(phase==='forward'){
      const prev=x;const p=advancePlough(field,step,x,v,heap,width,end,dt,mobile);x=p.x;v=p.velocity;heap=p.heap;
      assert.ok(x>=prev-1e-7&&heap<=capacity+1e-7);furthest=Math.max(furthest,x);
      if(p.full){
        returnTo=reverseTargetAfterDump(x,start,end,width);
        if(x<end-1)mid++;
        close(heap,capacity);
        phase='dump';age=0;load=heap;dumps++;v=0;
      }else if(p.edge){
        x=end;returnTo=start;phase='reverse';v=0;
      }
    } else if(phase==='dump'){
      const released=releaseBucket(heap,load,3.5,dt);heap-=released;dumped+=released;age+=dt;
      if(age>=3.5&&heap<.001){dumped+=heap;heap=0;phase='reverse';v=0;}
    } else {
      const prev=x;const r=advanceReverse(x,v,returnTo,dt,mobile);x=r.x;v=r.velocity;
      assert.ok(x<=prev+1e-7);
      if(r.done){reversals++;phase='forward';}
    }
    assert.ok(x>=start-1e-6&&x<=end+1e-6);
    if(i%60===0)close(initial+added,sum(field)+heap+dumped);
  }
  close(initial+added,sum(field)+heap+dumped);
  assert.ok(dumps>=2&&reversals>=2,`${lane} ${initiallyDense}: stalled`);
  assert.ok(furthest>start+width*.5);
  if(initiallyDense)assert.ok(mid>=1,`${lane}: no mid-lane full-capacity stop`);
  console.log(`${lane}px dense=${initiallyDense}: ${dumps} dumps, ${reversals} reversals, ${mid} mid-lane full stops, furthest ${furthest.toFixed(1)}px; mass conserved`);
}
