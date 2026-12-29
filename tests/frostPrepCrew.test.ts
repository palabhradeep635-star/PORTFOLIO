import assert from 'node:assert/strict';
import {createPrepCrew,advancePrepCrew,prepCrewPose,PREP_ACTIONS,PREP_FRAMES,PREP_COLUMNS,PREP_ROWS} from '../src/components/frostPrepCrew';
let seed=2027;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
const s=createPrepCrew(rng),seen=new Set<string>();let last:string|null=null;
assert.equal(PREP_COLUMNS*PREP_ROWS,PREP_FRAMES*PREP_ACTIONS.length);
for(let i=0;i<120*60;i++){
 const t=i/60;advancePrepCrew(s,t,false,rng);const n=prepCrewPose(s,t,false);
 assert.notEqual(s.action,'cheer');assert.ok(n>=0&&n<PREP_FRAMES*3);
 if(s.playing&&s.action!==last){assert.notEqual(last,s.action);seen.add(s.action);last=s.action;}
 assert.equal(prepCrewPose(s,t,true),0);
}
assert.deepEqual(seen,new Set(['lights','carry','roll']));
let cheers=0;
for(let i=120*60;i<360*60;i++){const t=i/60;advancePrepCrew(s,t,true,rng);if(s.playing&&s.action==='cheer')cheers++}
assert.ok(cheers>0);
console.log('Independent prep crew, bounded atlas, random nonrepeating physical tasks; cheering date-gated.');
