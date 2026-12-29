/** One scrub clock drives every visual state, including the reverse walk. */
export const FILM_DURATION=42;
export const CHAPTERS=[
 {at:0,name:'Enclosure',eyebrow:'01 / Embedded systems',title:'Under the',accent:'surface.',description:'A machined enclosure opens to reveal the electronics within.'},
 {at:8,name:'Inside the chip',eyebrow:'02 / Conceptual microarchitecture',title:'Inside the',accent:'microcontroller.',description:'An illustrative dual-core die reveals signal and power paths. Not an exact ESP32 die.'},
 {at:16,name:'Reassembly',eyebrow:'03 / Hardware',title:'Back into',accent:'the device.',description:'The camera withdraws as the chip and enclosure return to their original positions.'},
 {at:25,name:'Connection',eyebrow:'04 / USB interface',title:'Connect the',accent:'hardware.',description:'The USB connection carries power and data between the device and computer.'},
 {at:30,name:'Software',eyebrow:'05 / Firmware · Python · API',title:'From signals',accent:'to software.',description:'A cinematic replay of firmware, model, inference and backend code.'},
 {at:35,name:'Workstation',eyebrow:'06 / Engineering practice',title:'Behind the',accent:'work.',description:'The camera pulls back to reveal a student at his workstation.'},
 {at:38.4,name:'Finale',eyebrow:'07 / Cut to black',title:'Wait a',accent:'second.',description:''},
] as const;
export type FilmMoment={time:number;chapter:number;original:boolean;source:number;blackout:number;ending:boolean};
export const clamp=(n:number)=>Math.min(1,Math.max(0,n));
export function ease(a:number,b:number,x:number){const u=clamp((x-a)/(b-a));return u*u*u*(u*(6*u-15)+10);}
export function filmMoment(progress:number):FilmMoment{
 const time=clamp(progress)*FILM_DURATION;
 let chapter=CHAPTERS.length-1;
 while(chapter>0&&time<CHAPTERS[chapter].at)chapter--;
 const original=time<=8||(time>=19&&time<=25);
 const source=time<=8?clamp(time/8):time<19?1:clamp(1-(time-19)/6);
 return {time,chapter,original,source,blackout:ease(40.2,41.65,time),ending:time>=38.8};
}
export function chapterProgress(index:number){return CHAPTERS[Math.max(0,Math.min(CHAPTERS.length-1,index))].at/FILM_DURATION;}
