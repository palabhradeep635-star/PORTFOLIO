import assert from 'node:assert/strict';
import { createEngineeringFrameStrip } from '../src/components/engineeringFrameStrip';
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{deviceMemory:8,hardwareConcurrency:8,connection:{effectiveType:'4g',downlink:20}}});
Object.assign(globalThis, {matchMedia:()=>({matches:false}),document:{documentElement:{dataset:{perfTier:'high'}}},window:{innerHeight:900},devicePixelRatio:1});
const images:FakeImage[]=[];
class FakeImage {
 onload:(()=>void)|null=null;onerror:(()=>void)|null=null;src='';decoding='';fetchPriority='';
 constructor(){images.push(this)}
 decode(){return Promise.resolve()}
}
Object.assign(globalThis,{Image:FakeImage});
const drawCalls:number[][]=[]; const statuses:boolean[]=[];
const canvas={width:0,height:0,dataset:{} as Record<string,string>,style:{visibility:''},getContext:()=>({drawImage:(_img:unknown,...args:number[])=>{drawCalls.push(args)}})};
const strip=createEngineeringFrameStrip(canvas as unknown as HTMLCanvasElement,v=>statuses.push(v));
assert.equal(canvas.width,1280);assert.equal(canvas.height,720);
strip.update(0,true);assert.match(images.at(-1)!.src,/frames-v3\/atlas-00\.webp$/);
images.at(-1)!.onload!();await Promise.resolve();await Promise.resolve();
assert.equal(canvas.dataset.frame,'0');assert.deepEqual(drawCalls.at(-1),[0,0,1280,720,0,0,1280,720]);
strip.update(11/647,true);assert.equal(canvas.dataset.frame,'11');assert.deepEqual(drawCalls.at(-1),[2560,2160,1280,720,0,0,1280,720]);
strip.update(.99,true);assert.equal(statuses.at(-1),false); // stale wrong chapter never displayed
const request=images.slice().reverse().find(x=>x.src.includes('frames-v3')&&x.onload)!;
request.onerror!();assert.equal(canvas.dataset.quality,'hd');assert.equal(canvas.width,864);
assert.ok(images.some(x=>x.src.includes('frames-v2')));
strip.update(0,false);strip.destroy();assert.ok(images.every(x=>!x.onload||!x.src||!x.src.includes('frames-v3')||x===images[0]));
console.log('Native atlas frame addressing, chapter seek, and automatic downgrade verified.');

const clip=createEngineeringFrameStrip(canvas as unknown as HTMLCanvasElement,()=>{},5,'disassembly/');
const before=images.length;
clip.update(0,true);
assert.match(images.at(-1)!.src,/disassembly\/frames-v3\/atlas-00\.webp$/);
images.at(-1)!.onload!();
await Promise.resolve();
await Promise.resolve();
for(const [progress,frame] of [[0,0],[.5,2],[1,4],[.5,2],[0,0]]){
 clip.update(progress,true);
 assert.equal(canvas.dataset.frame,String(frame));
}
assert.equal(images.length-before,1);
clip.destroy();

window.innerHeight=1080;
const master=createEngineeringFrameStrip(canvas as unknown as HTMLCanvasElement,()=>{},9,'disassembly/',true);
master.update(1,true);
assert.match(images.at(-1)!.src,/frames-v4\/atlas-02\.webp$/);
images.at(-1)!.onerror!();
assert.equal(canvas.dataset.quality,'native-720p');
master.destroy();
