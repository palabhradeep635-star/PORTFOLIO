import assert from 'node:assert/strict';
import {CHAPTERS,FILM_DURATION,filmMoment,chapterProgress} from '../src/components/engineeringTimeline';
const at=(s:number)=>filmMoment(s/FILM_DURATION);
assert.equal(FILM_DURATION,42);
assert.equal(CHAPTERS.length,7);
assert.equal(at(0).source,0);
assert.equal(at(4).source,.5);
assert.equal(at(8).source,1);
assert.equal(at(13).original,false);
assert.equal(at(19).source,1);
assert.equal(at(22).source,.5);
assert.equal(at(25).source,0);
assert.equal(at(30).chapter,4);
assert.equal(at(35).chapter,5);
assert.equal(at(39).ending,true);
assert.equal(at(41.8).blackout,1);
assert.equal(at(42).blackout,1);
assert.equal(at(25).blackout,0);
for(let x=0;x<=42;x+=.2){assert.deepEqual(at(x),at(x));assert(at(x).source>=0&&at(x).source<=1);}
for(let i=0;i<CHAPTERS.length;i++){assert.equal(at(chapterProgress(i)*FILM_DURATION+.005).chapter,i);}
console.log('Continuous clock: exact forward/reverse source endpoints, chip, cable, workstation, impact and blackout verified.');
