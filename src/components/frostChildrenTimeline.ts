/** Authored 12 fps poses; all phases share their endpoints and a fixed ground. */
export const CHILDREN_FPS=12;
export const CHILDREN_BUILD_FRAMES=84;
export const CHILDREN_WAVE_FRAMES=18;
export const CHILDREN_BUILD_SECONDS=CHILDREN_BUILD_FRAMES/CHILDREN_FPS;
export const CHILDREN_ATLAS_COLUMNS=12;
export const CHILDREN_ATLAS_ROWS=9;
export const childrenBuilt=(elapsed:number)=>elapsed>=CHILDREN_BUILD_SECONDS;

export function childrenPose(elapsed:number,reduced:boolean,giftWaveAge?:number):number {
  const complete=CHILDREN_BUILD_FRAMES-1;
  if(reduced)return complete;
  if(!childrenBuilt(elapsed))return Math.max(0,Math.min(complete,Math.floor(elapsed*CHILDREN_FPS)));
  // Wave only after building, including Santa's visit. Each wave starts and
  // ends at a matching neutral pose, preventing either an unfinished snowman
  // popping into existence or a wave jumping directly into an unrelated pose.
  const wave=Math.max(0,giftWaveAge??(elapsed-CHILDREN_BUILD_SECONDS))%9;
  const index=Math.floor(wave*CHILDREN_FPS);
  return index<CHILDREN_WAVE_FRAMES?CHILDREN_BUILD_FRAMES+index:complete;
}
