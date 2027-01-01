/** Three independently moving preparation helpers, sharing original authored
 * lighting and grounded miniature geometry. One atlas draw per navbar frame. */
export const PREP_FPS=24;
export const PREP_FRAMES=48;
export const PREP_COLUMNS=16;
export const PREP_ROWS=12;
export const PREP_ACTIONS=['lights','carry','roll','cheer'] as const;
export type PrepAction=typeof PREP_ACTIONS[number];
export type PrepCrewState={action:PrepAction;start:number;next:number;playing:boolean;previous:PrepAction|null;count:number};
function unit(n:number){return Math.min(.999999,Math.max(0,n))}
export function createPrepCrew(rng:()=>number=Math.random):PrepCrewState {
 return {action:'lights',start:0,next:.85+unit(rng())*2.2,playing:false,previous:null,count:0};
}
export function advancePrepCrew(s:PrepCrewState,elapsed:number,newYear:boolean,rng:()=>number=Math.random){
 if(s.playing&&s.action==='cheer'&&!newYear){s.playing=false;s.previous=null;s.next=elapsed+.8;return;}
 if(s.playing){
   if(elapsed-s.start<PREP_FRAMES/PREP_FPS)return;
   s.playing=false;s.previous=s.action;s.next=elapsed+.7+unit(rng())*3.1;
 }
 if(elapsed<s.next)return;
 const options:PrepAction[]=(newYear?[...PREP_ACTIONS]:PREP_ACTIONS.filter(v=>v!=='cheer')).filter(v=>v!==s.previous);
 s.action=options[Math.floor(unit(rng())*options.length)];
 s.start=elapsed;s.playing=true;s.count++;
}
export function prepCrewPose(state:PrepCrewState,elapsed:number,still:boolean){
 if(still||!state.playing)return 0;
 const f=Math.max(0,Math.floor((elapsed-state.start)*PREP_FPS));
 return f>=PREP_FRAMES?0:PREP_ACTIONS.indexOf(state.action)*PREP_FRAMES+f;
}
