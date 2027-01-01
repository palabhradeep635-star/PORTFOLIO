import assert from 'node:assert/strict';
import {selectHeroVideoQuality,heroVideoSources} from '../src/utils/heroVideoQuality';

function simulate({efficient=true,saveData=false,cores=8,connection='4g',downlink=undefined as number|undefined}={}) {
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{
   hardwareConcurrency:cores,deviceMemory:cores,
   connection:{saveData,effectiveType:connection,downlink},
   mediaCapabilities:{decodingInfo:async()=>({supported:true,smooth:true,powerEfficient:efficient})}
 }});
}
simulate();
assert.equal(await selectHeroVideoQuality(390,844,3),'portrait');
assert.equal(await selectHeroVideoQuality(1920,1080,1.5),'1440p');
assert.equal(await selectHeroVideoQuality(1440,900,1),'1080p');
assert.equal(await selectHeroVideoQuality(1280,720,1),'720p');
assert.equal(await selectHeroVideoQuality(844,390,2),'1080p');
simulate({efficient:false});
assert.equal(await selectHeroVideoQuality(390,844,3),'720p');
assert.equal(await selectHeroVideoQuality(1920,1080,2),'1080p');
simulate({cores:2});
assert.equal(await selectHeroVideoQuality(390,844,3),'720p');
simulate({saveData:true});
assert.equal(await selectHeroVideoQuality(1920,1080,2),'720p');
simulate({connection:'3g'});
assert.equal(await selectHeroVideoQuality(1920,1080,2),'720p');
assert.ok(heroVideoSources('portrait')[0].src.includes('hero_portrait_1440p'));
assert.ok(heroVideoSources('portrait').some(s=>s.src.includes('720p')));
simulate({downlink:2});assert.equal(await selectHeroVideoQuality(1920,1080,2),'720p');
simulate({downlink:4.8});assert.equal(await selectHeroVideoQuality(1920,1080,2),'1080p');
simulate({downlink:12});assert.equal(await selectHeroVideoQuality(1920,1080,2),'1440p');
assert.ok(heroVideoSources('1440p')[0].src.endsWith('v=8'));
console.log('16 source-selection and cache-version assertions passed.');
