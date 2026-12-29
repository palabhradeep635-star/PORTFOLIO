import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {createEngineeringFrameStrip} from './engineeringFrameStrip';
import './engineering-experience.css';
// A pack is enabled only after an approved disassembly clip has been processed.
import { frameCount, fullHD } from './engineeringMedia';
import {CHAPTERS,FILM_DURATION,filmMoment,chapterProgress} from './engineeringTimeline';
import {createEngineeringContinuum} from './engineeringContinuum';
const hardware = frameCount > 0;
const shots=CHAPTERS;
const count=shots.length;
const position=(i:number)=>Math.min(1,chapterProgress(i)+.012);
const poster=(i:number)=>[
 '/engineering/disassembly/shot-0.webp','/engineering/continuum/die.webp',
 '/engineering/disassembly/shot-0.webp','/engineering/continuum/desk.webp',
 '/engineering/source/1-900.webp','/engineering/continuum/desk.webp',
 '/engineering/continuum/desk.webp',
][i];
function Still({index}:{index:number}){
 return <img src={poster(index)} alt="" decoding="async" loading="lazy"/>;
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function goTo(element:HTMLElement,p=0,smooth=true){
 const rect=element.getBoundingClientRect();
 const viewport=element.querySelector<HTMLElement>('.engineering-viewport-probe')?.offsetHeight||window.innerHeight;
 const travel=Math.max(0,rect.height-viewport);
 window.scrollTo({top:window.scrollY+rect.top+p*travel,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
}
export function EngineeringCard(){
 return <button type="button" id="engineering-card" className="engineering-card"
   aria-label="Explore the engineering journey" onClick={()=>{const track=document.getElementById('engineering-track');if(track)goTo(track);}}>
  <Still index={0}/>
  <span className="engineering-card-top"><span>Engineering journey</span><span>01 / 0{count}</span></span>
  <span className="engineering-card-bottom"><span><strong>{hardware?"From hardware to software.":"From model to API."}</strong><small>Scroll to explore</small></span><span className="engineering-card-arrow" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 18 18 6M6 6h12v12"/></svg></span></span>
 </button>;
}
export function EngineeringExperience(){
 const track=useRef<HTMLElement>(null),frame=useRef<HTMLDivElement>(null),filmCanvas=useRef<HTMLCanvasElement>(null),continuumCanvas=useRef<HTMLCanvasElement>(null),fill=useRef<HTMLDivElement>(null),range=useRef<HTMLInputElement>(null);
 const mode=useRef('hidden'),playRaf=useRef(0),rawProgress=useRef(0),directSeek=useRef(false);
 const frameStrip=useRef<ReturnType<typeof createEngineeringFrameStrip>|null>(null);
 const continuum=useRef<ReturnType<typeof createEngineeringContinuum>|null>(null);
 const [chapter,setChapter]=useState(0),[near,setNear]=useState(false),[full,setFull]=useState(false),[framesReady,setFramesReady]=useState(false),[original,setOriginal]=useState(true),[playing,setPlaying]=useState(false),[reduced,setReduced]=useState(false);
 const stop=useCallback(()=>{if(playRaf.current){cancelAnimationFrame(playRaf.current);playRaf.current=0;setPlaying(false)}},[]);
 useEffect(()=>{
  if(!hardware||!filmCanvas.current||!continuumCanvas.current)return;
  const strip=createEngineeringFrameStrip(filmCanvas.current,setFramesReady,frameCount,"disassembly/",fullHD);frameStrip.current=strip;
  const composite=createEngineeringContinuum(continuumCanvas.current);continuum.current=composite;
  const resize=()=>composite.resize();window.addEventListener('resize',resize);
  return()=>{window.removeEventListener('resize',resize);strip.destroy();composite.destroy();frameStrip.current=null;continuum.current=null;};
 },[]);
 useEffect(()=>{
  const el=track.current,stage=frame.current,anchor=document.getElementById('engineering-card');
  if(!el||!stage||!anchor)return;
  const mq=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');
  const capability=()=>setReduced(mq.matches);
  capability();
  let raf=0,lastChapter=-1,lastOriginal=true,wasNear=false,dirty=true,visible=false,active=false,lastTime=0,lastPaint=-1,lastRange=-1,lastLayout='';
  let target=0,shown=0,wasActive=false,layoutDirty=true;
  let docTop=0,docBottom=0,anchorTop=0,anchorLeft=0,anchorWidth=0,anchorHeight=0,trackHeight=0,viewportHeight=0,viewportWidth=0,journeyTop=0;
  // Layout reads happen only after actual page movement or a resize.
  // Render-only settling frames never query layout or resize the stage.
  function measure(){
   const y=window.scrollY,h=window.innerHeight;
   // The scroll range is based on the stable small viewport. Mobile URL-bar
   // movement can resize the display, but must not seek the film backwards.
   if(layoutDirty){
    const r=el!.getBoundingClientRect(),a=anchor!.getBoundingClientRect();
    docTop=y+r.top;docBottom=y+r.bottom;trackHeight=r.height;
    anchorTop=y+a.top;anchorLeft=a.left;anchorWidth=a.width;anchorHeight=a.height;
    journeyTop=y+(el!.nextElementSibling?.getBoundingClientRect().top??r.bottom);
    viewportHeight=el!.querySelector<HTMLElement>('.engineering-viewport-probe')?.offsetHeight||h;
    viewportWidth=document.documentElement.clientWidth;
    layoutDirty=false;
   }
   const rTop=docTop-y,rBottom=docBottom-y;
   const close=rTop<h*2&&rBottom>-h*1.5;
   if(close!==wasNear){wasNear=close;setNear(close);}
   const start=Math.max(1,docTop-anchorTop+Math.min(h*.12,100));
   const enters=!mq.matches&&rTop<start&&rTop>1;
   const endEdge=Math.min(rBottom,journeyTop-y);
   active=rTop<=1&&endEdge>1;
   visible=(enters||active)&&!document.hidden;
   const nextMode=active?'full':enters?'expand':'hidden';
   if(mode.current!==nextMode){mode.current=nextMode;setFull(active);stage!.dataset.phase=nextMode;if(nextMode!=='hidden')window.dispatchEvent(new Event('engineering-enter'));}
   target=active&&endEdge<=viewportHeight?1:clamp(-rTop/Math.max(1,trackHeight-viewportHeight));rawProgress.current=target;
   if(!visible){if(stage!.style.visibility!=='hidden')stage!.style.visibility='hidden';lastLayout='';return}
   const t=enters?clamp(1-rTop/start):1;
   const u=mq.matches?1:t*t*t*(t*(t*6-15)+10);
   const top=enters?(anchorTop-y)*(1-u):Math.min(0,endEdge-h);
   const left=enters?anchorLeft*(1-u):0;
   const width=enters?anchorWidth*(1-u)+viewportWidth*u:viewportWidth;
   const height=enters?anchorHeight*(1-u)+h*u:h;
   const layout=[left,top,width,height,28*(1-u)].map(n=>Math.round(n*100)/100).join(',');
   if(layout!==lastLayout){
    lastLayout=layout;
    stage!.style.transform='translate3d('+left+'px,'+top+'px,0)';
    stage!.style.width=width+'px';stage!.style.height=height+'px';stage!.style.borderRadius=28*(1-u)+'px';
   }
   stage!.style.setProperty('--entry',String(clamp((u-.72)/.28)));
   stage!.style.visibility='visible';
  }
  function update(now:number){
   raf=0;
   if(dirty){dirty=false;measure();}
   const dt=lastTime?Math.min(250,Math.max(1,now-lastTime)):16.7;
   lastTime=now;
   const gap=target-shown;
   // Exponential time-based damping is refresh-rate independent. Large jumps,
   // direct chapter controls and the entry/exit boundaries must never lag.
   if(!active||!wasActive||mq.matches||directSeek.current||Math.abs(gap)>.08||target===0||target===1)shown=target;
   else{
    const tau=gap<0?24:40;
    shown+=gap*(-Math.expm1(-dt/tau));
    if(Math.abs(target-shown)<.00035)shown=target;
   }
   directSeek.current=false;wasActive=active;
   const moment=filmMoment(shown),i=moment.chapter;
   const phase=i+(shown-chapterProgress(i))/Math.max(.001,(i===count-1?1:chapterProgress(i+1))-chapterProgress(i));
   if(visible){
    // Drive the dissolve and focus from scroll position, including on reversal.
    stage!.style.setProperty('--phase',String(phase));
    stage!.style.setProperty('--original',moment.original&&!mq.matches?'1':'0');
    stage!.style.setProperty('--blackout',mq.matches?'0':String(moment.blackout));
    stage!.dataset.ending=String(moment.ending&&!mq.matches);
    stage!.dataset.time=moment.time.toFixed(3);
    stage!.style.setProperty('--exit',String(mq.matches?1:clamp((docBottom-window.scrollY)/window.innerHeight)));
   }
   if(i!==lastChapter){lastChapter=i;setChapter(i);range.current?.setAttribute('aria-valuetext',shots[i].name);}
   if(visible&&shown!==lastPaint){
    lastPaint=shown;
    if(fill.current)fill.current.style.transform='scaleX('+shown+')';
    const value=Math.round(shown*1000);
    if(range.current&&value!==lastRange){lastRange=value;range.current.value=String(value);}
   }
   if(moment.original!==lastOriginal){lastOriginal=moment.original;setOriginal(moment.original);}
   const canRender=wasNear&&!mq.matches&&!document.hidden;
   // The exact Wan clip is re-used in reverse after the dual-core excursion.
   // Warm its endpoint shortly before returning to the open enclosure.
   const warmReverse=moment.time>18.15&&moment.time<19;
   frameStrip.current?.update(moment.source,canRender&&(moment.original||warmReverse));
   continuum.current?.update(moment.time,canRender);
   if(active&&!document.hidden&&shown!==target&&!mq.matches)raf=requestAnimationFrame(update);
   else lastTime=0;
  }
  const schedule=()=>{dirty=true;if(!raf)raf=requestAnimationFrame(update)};
  const relayout=()=>{layoutDirty=true;schedule()};
  const ro=new ResizeObserver(relayout);ro.observe(el);ro.observe(anchor);ro.observe(document.body);
  const change=()=>{capability();stop();relayout()};
  const onKey=(e:KeyboardEvent)=>{if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown','Escape'].includes(e.key))stop()};
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',relayout,{passive:true});
  window.addEventListener('wheel',stop,{passive:true});window.addEventListener('touchstart',stop,{passive:true});window.addEventListener('keydown',onKey);
  document.addEventListener('visibilitychange',change);mq.addEventListener('change',change);coarse.addEventListener('change',change);
  schedule();
  return()=>{cancelAnimationFrame(raf);cancelAnimationFrame(playRaf.current);ro.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',relayout);window.removeEventListener('wheel',stop);window.removeEventListener('touchstart',stop);window.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',change);mq.removeEventListener('change',change);coarse.removeEventListener('change',change);};
 },[stop]);
 const seek=(p:number)=>{stop();directSeek.current=true;if(track.current)goTo(track.current,p,false)};
 const skip=()=>{stop();const next=track.current?.nextElementSibling;if(next instanceof HTMLElement)next.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});};
 const play=()=>{
  if(playing){stop();return;}
  if(reduced){chapter===count-1?skip():seek(position(chapter+1));return;}
  const start=rawProgress.current>=.995?0:rawProgress.current;let time=0;
  setPlaying(true);
  const tick=(t:number)=>{if(!time)time=t;const p=clamp(start+(t-time)/(1000*FILM_DURATION));if(track.current)goTo(track.current,p,false);if(p<1)playRaf.current=requestAnimationFrame(tick);else{stop();const next=track.current?.nextElementSibling;if(next instanceof HTMLElement)next.scrollIntoView({behavior:'smooth',block:'start'});}};
  playRaf.current=requestAnimationFrame(tick);
 };
 const showFrames=hardware&&original&&framesReady&&!reduced;
 const shot=shots[chapter];
 return <>
  <section ref={track} id="engineering-track" className="engineering-track" style={{height:count*(reduced?55:90)+100+"svh"}} aria-label="Interactive engineering film"><span className="engineering-viewport-probe" aria-hidden="true"/></section>
  {createPortal(<div ref={frame} className="engineering-stage" data-phase="hidden" data-renderer={reduced?'poster':showFrames?'frames':'continuum'} aria-hidden={!full}>
   <div className="engineering-stage-picture">
    {near&&<div className="engineering-poster-fallback"><Still index={chapter}/></div>}
    <canvas ref={continuumCanvas} className="engineering-continuum-canvas" style={{visibility:reduced?'hidden':'visible'}} aria-hidden="true"/>
    <canvas ref={filmCanvas} className="engineering-frame-canvas" style={{opacity:showFrames?'var(--original,0)':0}} aria-hidden="true"/>
   </div>
   <div className="engineering-stage-ui" inert={!full}>
    <header><span className="engineering-label">Engineering journey</span><div><button onClick={play}>{reduced?(chapter===count-1?'Finish':'Next shot'):playing?'Pause': 'Play film'}</button><button onClick={skip}>Skip to academic journey</button></div></header>
    <div className="engineering-stage-copy" key={chapter}>
     <span>{shot.eyebrow}</span><h2>{shot.title} <em>{shot.accent}</em></h2>{shot.description&&<p>{shot.description}</p>}
    </div>
    <footer><div className="engineering-stage-counter"><span>{String(chapter+1).padStart(2,'0')} / 0{count}</span><span>Scroll to explore ↓</span></div>
     <div className="engineering-stage-range"><div ref={fill}/><input ref={range} aria-label="Engineering film position" type="range" min="0" max="1000" defaultValue="0" onPointerDown={stop} onChange={e=>seek(+e.currentTarget.value/1000)}/></div>
     <nav aria-label="Engineering film chapters">{shots.map((s,i)=><button key={s.name} aria-label={s.name} aria-current={i===chapter} onClick={()=>seek(position(i))}>{s.name}</button>)}</nav>
    </footer>
   </div>
   <div className="engineering-blackout" aria-hidden="true"/>
  </div>,document.body)}
 </>;
}
