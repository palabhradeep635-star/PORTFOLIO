import assert from 'node:assert/strict';
import {createRoofSnow,depositRoof,roofSnowDepth,stepRoof,tractorRoof} from '../src/components/frostRoofSnow';
const sum=(a:number[])=>a.reduce((a,b)=>a+b,0);
const state=createRoofSnow(), ground=47, lane=400, width=27,height=width*260/318;
let seed=42,landed=0,previous=0,x=70,airborneMax=0,positiveVx=false,negativeVx=false;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const roof=()=>tractorRoof(x,width,height,ground,lane);
const step=(velocity:number,dt=1/60,low=false)=>{
  x=Math.max(width,Math.min(lane-width,x+velocity*dt));
  stepRoof(state,roof(),dt,velocity,previous,low,rng,(lx,m)=>{assert.ok(lx>=0&&lx<=lane);landed+=m;});
  previous=velocity;
  airborneMax=Math.max(airborneMax,state.clumps.length);
  assert.ok(state.clumps.length<=(low?4:7));
  assert.ok(Math.abs(state.deposited-state.mass-landed-sum(state.clumps.map(p=>p.mass)))<1e-7);
  assert.ok(state.mass>=0&&roofSnowDepth(state.mass,width*.337)<=2.25);
  for(const p of state.clumps){positiveVx ||= p.vx>0;negativeVx ||= p.vx<0;}
};
assert.ok(roof().left<x&&roof().right<x&&roof().top<ground);
for(let i=0;i<180;i++)step(0);
assert.ok(state.mass>2.5);assert.equal(state.shed,0);
depositRoof(state,1.1); // a directly intercepted flake
const priorShed=state.shed;
for(let i=0;i<30;i++)step(i<12?i*2.4:29);
assert.ok(state.shed>priorShed,'acceleration must shed snow');
for(let i=0;i<240;i++)step(i<15?29-i*4: -31);
for(let i=0;i<300;i++)step(0);
assert.ok(landed>0);assert.ok(positiveVx&&negativeVx);assert.ok(state.clumps.length<=7);
for(let i=0;i<9000;i++)step(i%60<25?24:i%60<45?-32:0,1/60,true);
assert.ok(state.shed>10&&state.landed>10);assert.ok(airborneMax<=7);assert.ok(Math.abs(state.landed-landed)<1e-7);
console.log(`Roof snow verified: ${state.deposited.toFixed(2)} deposited, ${state.shed.toFixed(2)} shed, ${landed.toFixed(2)} landed; bounded clumps, acceleration/braking, conservation.`);
