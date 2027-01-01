/** One eased stationary unload. Yaw turns toward the viewer; the real blade
 * pivots down, empties, lifts, then the rigid chassis re-aligns to the lane. */
const unit=(n:number)=>Math.min(1,Math.max(0,n));
const smooth=(n:number)=>{const t=unit(n);return t*t*(3-2*t);};
export function tractorDumpMotion(progress:number){
  const p=unit(progress);
  const yaw=p<.21?smooth(p/.21):p<.82?1:1-smooth((p-.82)/.18);
  const tip=p<.21?0:p<.54?smooth((p-.21)/.33):p<.65?1:p<.82?1-smooth((p-.65)/.17):0;
  // No release in the yaw-only phase, then a continuous gravity-assisted pour.
  const release=smooth((p-.29)/.34);
  const stage=p<.21?'turning':p<.29?'tipping':p<.63?'pouring':p<.65?'settled':p<.82?'lifting':'returning';
  return {yaw,tip,release,frame:yaw*10+tip*10,stage};
}
export function mechanicalRelease(heap:number,fullLoad:number,progress:number){
  const target=fullLoad*tractorDumpMotion(progress).release;
  return Math.min(heap,Math.max(0,target-(fullLoad-heap)));
}
