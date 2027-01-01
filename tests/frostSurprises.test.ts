import assert from 'node:assert/strict';
import { createFrostSurprises, type FrostSurprise } from '../src/components/frostSurprises';
function rng(seed: number) { return () => { seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296; }; }
function simulate(low: boolean, ready=true, seconds=420) {
 const scheduler=createFrostSurprises(low,rng(2026));
 const seen: FrostSurprise[]=[]; const starts:number[]=[]; const ends:number[]=[];
 let last:FrostSurprise|null=null;
 for(let i=0;i<seconds*60;i++){
  scheduler.advance(1/60,390,ready); const {kind,progress}=scheduler.state;
  assert.ok(progress>=0&&progress<=1);
  if(kind!==last){if(last)ends.push(i/60);if(kind){seen.push(kind);starts.push(i/60);}last=kind;}
 }
 return {seen,starts,ends};
}
const normal=simulate(false), low=simulate(true), missing=simulate(false,false);
assert.equal(normal.seen[0],'santa'); assert.equal(low.seen[0],'santa');
assert.ok(normal.starts[0]>=3.4&&normal.starts[0]<6.6);
assert.deepEqual(new Set(normal.seen),new Set(['santa','gift','starlight','flurry','celebration']));
assert.ok(normal.seen.every((v,i)=>i===0||v!==normal.seen[i-1]));
assert.ok(low.seen.every((v,i)=>i===0||v!==low.seen[i-1]));
assert.ok(low.starts.slice(1).every((start,i)=>start-low.ends[i]>=12.9));
assert.ok(normal.starts.slice(1).every((start,i)=>start-normal.ends[i]>=5.9));
assert.ok(low.seen.length<normal.seen.length);
assert.ok(!missing.seen.includes('santa'));
assert.equal(missing.seen[0],'celebration'); // holiday fireworks can begin while child/Santa assets warm up
const celebrationIndices=normal.seen.flatMap((v,i)=>v==='celebration'?[i]:[]);
assert.ok(celebrationIndices.length>=3);
assert.ok(celebrationIndices.slice(1).every((v,i)=>v-celebrationIndices[i]<=5));
const santaIndices=normal.seen.flatMap((v,i)=>v==='santa'?[i]:[]);
assert.ok(santaIndices.slice(1).every((v,i)=>v-santaIndices[i]<=4));
const paused=createFrostSurprises(false,()=>0.5);
paused.advance(1000,390,true);assert.equal(paused.state.kind,null); // idle/hidden catch-up is clamped
for(let i=0;i<400;i++)paused.advance(1/60,390,true);assert.equal(paused.state.kind,'santa');
const oldAge=paused.state.age;paused.advance(0,390,true);assert.equal(paused.state.age,oldAge);
paused.reset();assert.equal(paused.state.kind,null);assert.equal(paused.state.progress,0);
console.log(`Frost scheduler verified: ${normal.seen.length} desktop and ${low.seen.length} low-tier events; all five variants, no back-to-back repeats, bounded gaps/hidden catch-up.`);

const ny=createFrostSurprises(false,rng(42));
let nyCount=0;const events:FrostSurprise[]=[];let prior:FrostSurprise|null=null;
for(let i=0;i<240*60;i++){
 const active=i>=15*60&&i<180*60;
 ny.advance(1/60,400,true,active);
 if(!active)assert.notEqual(ny.state.kind,'newyear');
 if(ny.state.kind!==prior){prior=ny.state.kind;if(prior){events.push(prior);if(prior==='newyear')nyCount++;}}
}
assert.ok(nyCount>=2);assert.ok(events.every((v,i)=>i===0||v!==events[i-1]));
const freshNY=createFrostSurprises(true,()=>.5);
for(let i=0;i<20;i++)freshNY.advance(1/60,320,true,true);
assert.equal(freshNY.state.kind,'newyear');
// End immediately and stop scheduling fireworks at the campaign gate.
freshNY.advance(1/60,320,true,false);assert.equal(freshNY.state.kind,null);
console.log(`New Year scheduler verified: ${nyCount} seasonal celebrations, the year-specific animation never plays outside its gate.`);
