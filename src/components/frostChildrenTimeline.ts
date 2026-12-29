/** Authored 24 fps poses; all phases share their endpoints and a fixed ground. */
export const CHILDREN_FPS=24;
export const CHILDREN_BUILD_FRAMES=168;
export const CHILDREN_WAVE_FRAMES=36;
export const CHILDREN_BUILD_SECONDS=CHILDREN_BUILD_FRAMES/CHILDREN_FPS;
export const CHILDREN_ATLAS_COLUMNS=17;
export const CHILDREN_ATLAS_ROWS=17;
export const CHILDREN_ACTIONS=['wave','look','hop'] as const;
export const CHILDREN_PLAY_ACTIONS=['pack','toss','powder'] as const;
export const CHILDREN_PLAY_FRAMES=48;
export const CHILDREN_PLAY_COLUMNS=12;
export const CHILDREN_PLAY_ROWS=12;
export type ChildrenAction=typeof CHILDREN_ACTIONS[number]|typeof CHILDREN_PLAY_ACTIONS[number];
const isPlay=(a:ChildrenAction):a is typeof CHILDREN_PLAY_ACTIONS[number]=>CHILDREN_PLAY_ACTIONS.includes(a as typeof CHILDREN_PLAY_ACTIONS[number]);
const actionDuration=(a:ChildrenAction)=>(isPlay(a)?CHILDREN_PLAY_FRAMES:CHILDREN_WAVE_FRAMES)/CHILDREN_FPS;
export function chooseChildrenAction(last:ChildrenAction,rng:()=>number=Math.random,playReady=false):ChildrenAction{
  const pool:ChildrenAction[]=playReady?[...CHILDREN_ACTIONS,...CHILDREN_PLAY_ACTIONS]:[...CHILDREN_ACTIONS];
  const options=pool.filter(x=>x!==last);
  return options[Math.min(options.length-1,Math.floor(Math.max(0,rng())*options.length))];
}
export const childrenBuilt=(elapsed:number)=>elapsed>=CHILDREN_BUILD_SECONDS;

export type ChildrenIdleState={action:ChildrenAction;startedAt:number;nextAt:number;santaWaveLatched:boolean};
export function createChildrenIdle(rng:()=>number=Math.random):ChildrenIdleState{
 return {action:'wave',startedAt:CHILDREN_BUILD_SECONDS,nextAt:CHILDREN_BUILD_SECONDS+5+rng()*4,santaWaveLatched:false};
}
/** The existing scene clock owns all action starts. The currently running
 * clip always completes, even when Santa requests a wave in the middle. */
export function advanceChildrenIdle(state:ChildrenIdleState,elapsed:number,santaWave:boolean,rng:()=>number=Math.random,playReady=false){
 if(!santaWave)state.santaWaveLatched=false;
 if(!childrenBuilt(elapsed)||elapsed-state.startedAt<actionDuration(state.action))return;
 if((santaWave&&!state.santaWaveLatched)||elapsed>=state.nextAt){
  state.action=santaWave?'wave':chooseChildrenAction(state.action,rng,playReady);
  state.startedAt=elapsed;state.nextAt=elapsed+4+rng()*6;
  if(santaWave)state.santaWaveLatched=true;
 }
}
export function childrenPose(elapsed:number,reduced:boolean,giftWaveAge?:number,action:ChildrenAction='wave'):number {
  const complete=CHILDREN_BUILD_FRAMES-1;
  if(reduced)return complete;
  if(!childrenBuilt(elapsed))return Math.max(0,Math.min(complete,Math.floor(elapsed*CHILDREN_FPS)));
  // Wave only after building, including Santa's visit. Each wave starts and
  // ends at a matching neutral pose, preventing either an unfinished snowman
  // popping into existence or a wave jumping directly into an unrelated pose.
  const wave=Math.max(0,giftWaveAge??(elapsed-CHILDREN_BUILD_SECONDS));
  const index=Math.floor(wave*CHILDREN_FPS);
  if(isPlay(action))return complete;
  return index<CHILDREN_WAVE_FRAMES?CHILDREN_BUILD_FRAMES+CHILDREN_ACTIONS.indexOf(action)*CHILDREN_WAVE_FRAMES+index:complete;
}

/** Original neutral endpoints are authored into the separate play atlas. */
export function childrenPlayPose(age:number,action:ChildrenAction,reduced:boolean,ready:boolean) {
  if(reduced||!ready||!isPlay(action)||age<0)return undefined;
  const index=Math.floor(age*CHILDREN_FPS);
  return index<CHILDREN_PLAY_FRAMES?CHILDREN_PLAY_ACTIONS.indexOf(action)*CHILDREN_PLAY_FRAMES+index:undefined;
}
