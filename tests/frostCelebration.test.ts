import assert from 'node:assert/strict';
import { celebrationLaunches, paintCelebrationFireworks, paintCelebrationLights } from '../src/components/frostCelebration';

for(const [width,height] of [[390,844],[1280,720],[1920,1080]])for(const low of [false,true])for(const dir of [-1,1] as const){
  let visible=0;
  for(let i=0;i<=200;i++){
    const progress=i/200, launches=celebrationLaunches(progress,dir,width,height,low,9);
    assert.ok(launches.length<=(low?2:3));
    for(const l of launches){
      assert.ok(l.progress>0 && l.progress<1);
      assert.ok(l.x-l.radius>=0 && l.x+l.radius<=width);
      assert.ok(l.y-l.radius>=0 && l.y+l.radius<=height);
      // Near either side; no bursts centered over headline or CTA.
      assert.ok(l.x<width*.3 || l.x>width*.7);
      assert.ok(l.y<height*.35);
      visible++;
    }
  }
  assert.ok(visible>0);
  assert.equal(celebrationLaunches(0,dir,width,height,low,0).length,0);
  assert.equal(celebrationLaunches(1,dir,width,height,low,0).length,0);
}

function spyContext(){
  let saves=0, restores=0, calls=0;
  const alphas:number[]=[]; const values:number[]=[];
  let raw:any;
  raw=new Proxy({globalAlpha:1},{
    get(obj:any,key:string){
      if(key in obj)return obj[key];
      return (...args:number[])=>{calls++;if(key==='save')saves++;if(key==='restore')restores++;values.push(...args.filter(a=>typeof a==='number'));};
    },
    set(obj:any,key:string,value:any){if(key==='globalAlpha')alphas.push(value);obj[key]=value;return true;}
  });
  return {ctx:raw as CanvasRenderingContext2D, stats:()=>({saves,restores,calls,alphas,values})};
}
const desktop=spyContext(), reduced=spyContext();
paintCelebrationLights(desktop.ctx,1254,45,3600,false,false,.7);
paintCelebrationLights(reduced.ctx,390,38,3600,true,true,0);
const reducedLater=spyContext();paintCelebrationLights(reducedLater.ctx,390,38,22000,true,true,0);
assert.deepEqual(reduced.stats().alphas,reducedLater.stats().alphas);
assert.deepEqual(reduced.stats().values,reducedLater.stats().values);
assert.ok(reduced.stats().calls<desktop.stats().calls);
for(const mode of [desktop,reduced]){
  const stats=mode.stats();assert.equal(stats.saves,stats.restores);assert.ok(stats.calls<300);assert.ok(stats.alphas.every(a=>a>=0&&a<=1));assert.ok(stats.values.every(Number.isFinite));
}
for(const p of [0,.1,.27,.55,.82,.99,1]){
  const fireworks=spyContext(), bounds:number[][]=[];
  const painted=paintCelebrationFireworks(fireworks.ctx,p,1,1280,720,false,3,(x,y,r)=>bounds.push([x,y,r]));
  assert.equal(painted,Boolean(bounds.length));
  const stats=fireworks.stats();assert.equal(stats.saves,stats.restores);assert.ok(stats.calls<350);
  assert.ok(stats.alphas.every(a=>a>=0&&a<=1));assert.ok(stats.values.every(Number.isFinite));
  assert.ok(bounds.every(b=>b.every(Number.isFinite)&&b[2]>0&&b[2]<75));
}
console.log('Celebration lights and fireworks verified: static reduced motion, bounded canvas operations, staggered upper-corner rockets and nonflashing fades.');
