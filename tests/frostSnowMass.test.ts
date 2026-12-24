import assert from 'node:assert/strict';
import { shouldUnload, turnaroundMotion, TURN_SECONDS, type TractorHeading } from '../src/components/tractorRouteMotion';
import { mechanicalRelease } from '../src/components/tractorDumpMotion';
import { accumulateSnow, advancePlough, advanceReverse, distanceToCapacity, ploughCapacity, resampleMass, reverseTargetAfterDump, snowRenderDepth, sweepSnow } from '../src/components/frostSnowMass';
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

// Full-lane progress with the real park, dump, watch, retreat and unswept-frontier logic.
// Simulate realistic snowfall plus scattered visible flakes and record first edge arrival.
for (const [lane,initiallyDense,slow] of ([80,180,400,820,1254].flatMap(lane=>[[lane,false,false],[lane,true,false]]) as [number,boolean,boolean][]).concat([[1254,true,true]])){
  const width=lane<560?31:39, mobile=lane<560, capacity=ploughCapacity(width), start=Math.min(lane*.27,width*1.35+6), end=lane-width*.47-1;
  const field = new Float64Array(Math.ceil(lane/5)+1).fill(initiallyDense?35:4);
  const step=lane/(field.length-1), profile=new Float32Array(field.length).fill(.55);
  const initial=sum(field);
  let added=0,dumped=0,heap=0,x=start,v=0,load=0,age=0,dumps=0,reversals=0,mid=0,returnTo=start,frontier=start,furthest=start,firstEdge=-1,seed=23,heading:TractorHeading=1,turnOrigin=start,partialDumps=0;
  let phase:'park'|'forward'|'dump'|'watch'|'turn'|'return'='park',parkDelay=3.2;
  const dumpDuration=slow?4.4:4.15,watchDuration=slow?3.6:1.15;
  for(let i=0;i<60*600;i++){
    const dt=1/60;age+=dt;added+=accumulateSnow(field,profile,step,dt);
    if(i%(mobile?12:5)===0){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const deposit=.75;field[seed%field.length]+=deposit;added+=deposit;}
    if(phase==='park'){
      if(age>=parkDelay){phase='forward';age=0;}
    }else if(phase==='forward'){
      const prev=x,priorFrontier=frontier;
      const p=advancePlough(field,step,x,v,heap,width,end,dt,mobile,frontier);x=p.x;v=p.velocity;heap=p.heap;frontier=Math.max(frontier,x);
      assert.ok(x>=prev-1e-7&&heap<=capacity+1e-7);furthest=Math.max(furthest,x);
      if(x<priorFrontier-1e-7)assert.ok(x<frontier); // physical backtrack approach, not a teleport
      if(p.edge&&firstEdge<0)firstEdge=i*dt;
      if(shouldUnload(p.full,p.edge)){
        if(p.edge&&!p.full){x=end;partialDumps++;}
        if(!p.edge)close(heap,capacity);
        returnTo=reverseTargetAfterDump(x,start,end,width);
        if(x<end-1)mid++;else frontier=start;
        phase='dump';age=0;load=heap;dumps++;v=0;
      }
    } else if(phase==='dump'){
      const released=mechanicalRelease(heap,load,age/dumpDuration);heap-=released;dumped+=released;
      if(age>=dumpDuration&&heap<.001){dumped+=heap;heap=0;phase='watch';age=0;v=0;}
    } else if(phase==='watch'){
      if(age>=watchDuration){phase='turn';age=0;turnOrigin=x;v=0;}
    } else if(phase==='turn'){
      const turn=turnaroundMotion(age/TURN_SECONDS,heading,turnOrigin,width,start,end);x=turn.x;
      if(turn.finished){
        heading=turn.heading;x=turnOrigin;v=0;age=0;
        if(heading===-1)phase='return';else{phase='park';parkDelay=frontier>start+1?(slow?1.25:1.15):(slow?3:2.4);}
      }
    } else {
      assert.equal(heading,-1);
      const prev=x;const r=advanceReverse(x,v,returnTo,dt,mobile);x=r.x;v=r.velocity;
      assert.ok(x<=prev+1e-7);
      if(r.done){reversals++;phase='turn';age=0;turnOrigin=x;v=0;}
    }
    assert.ok(x>=start-1e-6&&x<=end+1e-6);
    if(i%60===0)close(initial+added,sum(field)+heap+dumped);
  }
  close(initial+added,sum(field)+heap+dumped);
  assert.ok(dumps>=2&&reversals>=2,`${lane} ${initiallyDense}: stalled`);
  assert.ok(firstEdge>=0&&firstEdge<=480,`${lane}px dense=${initiallyDense}: did not finish within 480sec, furthest ${furthest}`);
  if(lane===80)assert.ok(partialDumps>=1);
  if(initiallyDense&&lane>=400)assert.ok(mid>=1,`${lane}: no mid-lane full-capacity stop`);
  console.log(`${lane}px dense=${initiallyDense} slow=${slow}: first edge ${firstEdge.toFixed(1)}s, ${dumps} dumps, ${reversals} reversals, ${mid} mid-lane full stops, ${partialDumps} partial edge unloads; mass conserved`);
}
