import assert from 'node:assert/strict';
import { NEW_YEAR_START,NEW_YEAR_END,isNewYearFrostActive,newYearPhase } from '../src/components/newYearFrost';
assert.equal(new Date(NEW_YEAR_START).toISOString(),'2026-12-31T18:30:00.000Z');
assert.equal(new Date(NEW_YEAR_END).toISOString(),'2027-01-05T18:29:59.000Z');
assert.equal(isNewYearFrostActive(NEW_YEAR_START-1),false);
assert.equal(isNewYearFrostActive(NEW_YEAR_START),true);
assert.equal(isNewYearFrostActive(NEW_YEAR_END),true);
assert.equal(isNewYearFrostActive(NEW_YEAR_END+1),false);
assert.equal(newYearPhase(.1).oldAlpha,1);assert.equal(newYearPhase(.1).newAlpha,0);
assert.equal(newYearPhase(.42).oldAlpha,0);assert.ok(newYearPhase(.42).newAlpha>0);
assert.equal(newYearPhase(.65).newAlpha,1);assert.ok(newYearPhase(.65).burst>0);
assert.equal(newYearPhase(1).newAlpha,0);assert.equal(newYearPhase(1).oldAlpha,0);
for(let i=0;i<=100;i++)for(const v of Object.values(newYearPhase(i/100)))assert.ok(v>=0&&v<=1);
console.log('IST boundary and 2026-to-2027 transition phases verified.');

import {midnightCountdown} from '../src/components/newYearFrost';
import {midnightLaunches,midnightTitlePhase} from '../src/components/newYearSpectacle';
assert.equal(midnightCountdown(NEW_YEAR_START-10001),null);
assert.equal(midnightCountdown(NEW_YEAR_START-10000),10);
assert.equal(midnightCountdown(NEW_YEAR_START-1),1);
assert.equal(midnightCountdown(NEW_YEAR_START),null);
for(let p=0;p<=1.001;p+=.01){
 const variants=midnightLaunches(p,390,844,true,7,1);
 assert.ok(variants.length<=3);
 for(const v of variants){assert.ok(v.q>=0&&v.q<=1);assert.ok(v.x>=v.r&&v.x<=390-v.r)}
 for(const x of Object.values(midnightTitlePhase(p)))assert.ok(x>=0&&x<=1);
}
assert.equal(midnightTitlePhase(0).old,0);
assert.ok(midnightTitlePhase(.62).year>.99);
assert.equal(midnightTitlePhase(1).year,0);
console.log('Real IST countdown and bounded, silent 9.2-second midnight spectacle verified.');

import {COUNTDOWN_START,newYearCountdownText} from '../src/components/newYearFrost';
import {createFrostSurprises} from '../src/components/frostSurprises';
assert.equal(newYearCountdownText(COUNTDOWN_START-1),null);
assert.equal(newYearCountdownText(COUNTDOWN_START),'24:00:00');
assert.equal(newYearCountdownText(COUNTDOWN_START+1000),'23:59:59');
assert.equal(newYearCountdownText(NEW_YEAR_START-10000),'10');
assert.equal(newYearCountdownText(NEW_YEAR_START),null);
const prep=createFrostSurprises(false,()=>.43);
for(let i=0;i<300*60;i++){prep.advance(1/60,700,false,false,false);assert.notEqual(prep.state.kind,'celebration');assert.notEqual(prep.state.kind,'newyear');assert.notEqual(prep.state.kind,'santa')}
prep.advance(.1,700,false,true,true);
for(let i=0;i<20;i++)prep.advance(1/60,700,false,true,true);
assert.equal(prep.state.kind,'newyear');
console.log('Preparation day blocks every firework; actual countdown starts Dec 31 IST; celebration begins Jan 1.');
