import assert from 'node:assert/strict';
import {isChristmasSantaActive} from '../src/components/frostSeason';
import {createFrostSurprises} from '../src/components/frostSurprises';
const cutoff=Date.parse('2026-12-26T00:00:00+05:30');
assert.equal(isChristmasSantaActive(cutoff-1),true);
assert.equal(isChristmasSantaActive(cutoff),false);
assert.equal(isChristmasSantaActive(Date.parse('2026-12-30T02:53:00+05:30')),false);
assert.equal(isChristmasSantaActive(Date.parse('2027-01-01T00:00:00+05:30')),false);
const s=createFrostSurprises(false,()=>.5);
for(let i=0;i<400;i++)s.advance(1/60,800,true);
assert.equal(s.state.kind,'santa');
s.advance(1/60,800,false);
assert.equal(s.state.kind,null);
for(let i=0;i<120*60;i++){s.advance(1/60,800,false);assert.notEqual(s.state.kind,'santa');}
console.log('Santa ends at midnight IST after Christmas, including open tabs.');
