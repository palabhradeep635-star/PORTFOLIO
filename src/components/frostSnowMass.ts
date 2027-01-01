/** Physics keeps absolute snow mass in a fixed number of cells. Drawing height is
 * compressed independently, so the navigation rail remains readable even after hours. */
export const ploughCapacity = (width: number) => Math.max(40, width * width * .98);
export const snowRenderDepth = (mass: number, step: number, limit: number) =>
  limit * -Math.expm1(-Math.max(0, mass) / Math.max(.001, step * limit));

export function accumulateSnow(snow: Float64Array, profile: Float32Array, step: number, dt: number) {
  let total = 0;
  for(let i=0;i<snow.length;i++){
    const deposited=dt * step * (.035 + .09 * profile[i]);
    snow[i]+=deposited;total+=deposited;
  }
  return total;
}

/** Map absolute mass into a new fixed-size grid conservatively. */
export function resampleMass(old: Float64Array, size: number) {
  const next=new Float64Array(size);
  if(!old.length||!size)return next;
  for(let i=0;i<old.length;i++){
    const position=i/Math.max(1,old.length-1)*(size-1);
    const a=Math.floor(position), fraction=position-a;
    next[a]+=old[i]*(1-fraction);
    if(a+1<size)next[a+1]+=old[i]*fraction;
  }
  return next;
}

const reserve = (step:number) => .09*step; // thin tread/ground dust left behind
/** Look ahead no farther than a braking horizon; report how far until the blade fills. */
export function distanceToCapacity(snow: Float64Array, step:number, front:number, remaining:number, horizon:number) {
  if(remaining<=0)return 0;
  const from=Math.max(0,Math.floor(front/step));
  const to=Math.min(snow.length-1,Math.floor((front+horizon)/step));
  let available=remaining;
  for(let i=from;i<=to;i++){
    available-=Math.max(0,snow[i]-reserve(step));
    if(available<=0)return Math.max(0,i*step-front);
  }
  return Infinity;
}

/** Collect only up to bucket capacity, leaving surplus in its original cell.
 * Position stops at the blade's actual full-capacity point, never the far edge. */
export function sweepSnow(snow:Float64Array,step:number,before:number,next:number,bladeOffset:number,heap:number,capacity:number) {
  let collected=0;
  const from=Math.max(0,Math.floor((before+bladeOffset)/step));
  const to=Math.min(snow.length-1,Math.floor((next+bladeOffset)/step));
  for(let i=from;i<=to;i++){
    const removed=Math.min(Math.max(0,snow[i]-reserve(step)),Math.max(0,capacity-heap-collected));
    snow[i]-=removed;collected+=removed;
    if(heap+collected>=capacity-1e-7)return {collected,full:true,x:Math.max(before,Math.min(next,i*step-bladeOffset))};
  }
  return {collected,full:false,x:next};
}

/** Continuous grounded forward motion with load-dependent speed and early capacity stop. */
export function advancePlough(snow:Float64Array,step:number,x:number,velocity:number,heap:number,tractorWidth:number,end:number,dt:number,mobile:boolean,frontier=x){
  const capacity=ploughCapacity(tractorWidth),blade=tractorWidth*.47;
  const loadFactor=1/(1+heap/capacity*.65);
  const remaining=Math.max(0,end-x);
  const sweepStart=Math.max(x,Math.min(end,frontier));
  const gap=sweepStart-x;
  const fullIn=gap+distanceToCapacity(snow,step,sweepStart+blade,capacity-heap,Math.min(Math.max(0,end-sweepStart),Math.max(30,velocity*velocity/100+step*2)));
  const braking=Math.min(remaining,fullIn);
  const target=Math.min((mobile?34:60)*loadFactor,Math.sqrt(2*72*Math.max(.22,braking)));
  const nextVelocity=velocity+(target-velocity)*(1-Math.exp(-dt*3.2));
  const next=Math.min(end,x+Math.max(0,nextVelocity)*dt);
  // Reverse retreats with blade raised; do not scoop fresh powder twice before
  // rejoining the previous forward frontier. At the frontier resume the exact
  // partly-cleared cell so its remaining mass is never silently discarded.
  const sweep=next<sweepStart ? {collected:0,full:false,x:next}
    : sweepSnow(snow,step,sweepStart,next,blade,heap,capacity);
  return {x:sweep.x,velocity:nextVelocity,heap:heap+sweep.collected,full:sweep.full,edge:remaining<.25||sweep.x>=end-.15};
}

export function advanceReverse(x:number,velocity:number,start:number,dt:number,mobile:boolean){
  const remaining=Math.max(0,x-start);
  const target=-Math.min(mobile?23:39,Math.sqrt(2*62*remaining));
  const nextVelocity=velocity+(target-velocity)*(1-Math.exp(-dt*2.3));
  const next=Math.max(start,x+Math.min(0,nextVelocity)*dt);
  const done=remaining<.25||next<=start+.15;
  return {x:done?start:next,velocity:done?0:nextVelocity,done};
}

export function releaseBucket(heap:number,load:number,duration:number,dt:number){
  return Math.min(heap,dt*load/duration);
}

/** Back up one to two vehicle lengths after a mid-lane unload; return home after the far edge. */
export function reverseTargetAfterDump(x:number,start:number,end:number,width:number){
  if(x>=end-.25)return start;
  return Math.max(start,x-Math.max(width*1.12,Math.min(width*1.7,(end-start)*.028)));
}
