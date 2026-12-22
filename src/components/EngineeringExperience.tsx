import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { FilmState } from './EngineeringJourneyFilm';
import {createEngineeringFrameStrip} from './engineeringFrameStrip';
import './engineering-experience.css';

const Scene = React.lazy(() => import('./EngineeringJourneyFilm'));
const ASSET = '/engineering/';
const shots = [
 [0,'Device','Embedded IoT','From sensors','to software.','A telemetry device turns physical measurements into useful data.'],
 [.18,'Enclosure','Mechanical design','Under the','enclosure.','Four threaded fasteners release the lid, exposing the sensor and radio module.'],
 [.241,'Circuit','Circuit design','A signal','takes shape.','The ESP32 prepares sensor readings for wireless transmission.'],
 [.351,'Silicon','ESP32 · Concept cutaway','Inside the','silicon.','Gold wires connect the die to its leads. This internal layout is illustrative.'],
 [.47,'Assembly','Mechanical alignment','Back in','alignment.','The chip, shield and enclosure return to their seats.'],
 [.57,'Firmware','USB · C++','A serial','connection.','Firmware packages readings and sends them to the workstation.'],
 [.722,'Algorithms','Data structures','A moving','window.','A ring buffer keeps the latest 64 readings with constant-time insertion.'],
 [.766,'Software','Python · AI/ML · APIs','Models into','applications.','From inference to APIs, including my EfficientNet-B3 plant disease research.'],
 [.966,'Engineer','Abhradeep Pal','Behind the','systems.','Computer science at Chandigarh University, connecting hardware, AI and full-stack engineering.'],
] as const;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const chapterAt=(p:number)=>p<.076?0:p<.213?1:p<.279?2:p<.393?3:p<.536?4:p<.697?5:p<.744?6:p<.887?7:8;
const poster=(n:number)=>ASSET+'frames-v2/shot-'+n+'.webp';
function goTo(element:HTMLElement,p=0,smooth=true){
 const rect=element.getBoundingClientRect();
 const viewport=element.querySelector<HTMLElement>('.engineering-viewport-probe')?.offsetHeight||window.innerHeight;
 const travel=Math.max(0,rect.height-viewport);
 window.scrollTo({top:window.scrollY+rect.top+p*travel,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
}

export function EngineeringCard(){
 return <button type="button" id="engineering-card" className="engineering-card"
   aria-label="Explore the engineering journey" onClick={()=>{const track=document.getElementById('engineering-track');if(track)goTo(track);}}>
  <img src={poster(0)} alt="Rendered industrial telemetry device beside a laptop" decoding="async" loading="lazy"/>
  <span className="engineering-card-top"><span>Engineering journey</span><span>01 / 09</span></span>
  <span className="engineering-card-bottom"><span><strong>From sensors to software.</strong><small>Scroll to enter the device</small></span><span className="engineering-card-arrow" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 18 18 6M6 6h12v12"/></svg></span></span>
 </button>;
}

class SceneBoundary extends React.Component<{children:React.ReactNode; onFailure:()=>void},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFailure()}
 render(){return this.state.failed?null:this.props.children}
}
export function EngineeringExperience(){
 const track=useRef<HTMLElement>(null),frame=useRef<HTMLDivElement>(null),filmCanvas=useRef<HTMLCanvasElement>(null),fill=useRef<HTMLDivElement>(null),range=useRef<HTMLInputElement>(null);
 const state=useRef<FilmState>({progress:0,visible:false}),invalidate=useRef(()=>{});
 const mode=useRef('hidden'),playRaf=useRef(0),rawProgress=useRef(0),directSeek=useRef(false);
 const liveActive=useRef(false),frameStrip=useRef<ReturnType<typeof createEngineeringFrameStrip>|null>(null);
 const [chapter,setChapter]=useState(0),[near,setNear]=useState(false),[full,setFull]=useState(false),[liveAllowed,setLiveAllowed]=useState(false),[liveMounted,setLiveMounted]=useState(false),[liveReady,setLiveReady]=useState(false),[failed,setFailed]=useState(false),[framesReady,setFramesReady]=useState(false),[playing,setPlaying]=useState(false),[reduced,setReduced]=useState(false);
 const onReady=useCallback(()=>setLiveReady(true),[]);
 const stop=useCallback(()=>{if(playRaf.current){cancelAnimationFrame(playRaf.current);playRaf.current=0;setPlaying(false)}},[]);
 const onFailure=useCallback(()=>{
  liveActive.current=false;
  setLiveReady(false);setFailed(true);
  frameStrip.current?.update(state.current.progress,true);
 },[]);
 useEffect(()=>{
  if(!filmCanvas.current)return;
  const strip=createEngineeringFrameStrip(filmCanvas.current,setFramesReady);frameStrip.current=strip;
  return()=>{strip.destroy();frameStrip.current=null;};
 },[]);
 // Construct the expensive 3D scene only at an idle point near the film.
 // After construction retain it for the route lifetime; offscreen rendering
 // stops, but reverse entry never rebuilds geometry or the GPU context.
 useEffect(()=>{
  if(!near||!liveAllowed||liveMounted||failed)return;
  let timer:ReturnType<typeof setTimeout>;
  const delay=()=>{clearTimeout(timer);timer=setTimeout(()=>setLiveMounted(true),180);};
  delay();window.addEventListener('scroll',delay,{passive:true});
  return()=>{clearTimeout(timer);window.removeEventListener('scroll',delay);};
 },[near,liveAllowed,liveMounted,failed]);
 useEffect(()=>{
  const el=track.current,stage=frame.current,anchor=document.getElementById('engineering-card');
  if(!el||!stage||!anchor)return;
  const mq=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');
  const nav=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
  const capability=()=>{
   setReduced(mq.matches);
   setLiveAllowed(!mq.matches&&!coarse.matches&&!nav.connection?.saveData&&document.documentElement.dataset.perfTier!=='low'&&(nav.hardwareConcurrency||8)>4&&(nav.deviceMemory??8)>4);
  };
  capability();
  let raf=0,lastChapter=-1,wasNear=false,dirty=true,visible=false,active=false,lastTime=0,lastPaint=-1,lastRange=-1,lastLayout='';
  let target=0,shown=0,wasActive=false,wasRenderVisible=false,layoutDirty=true;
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
   const enters=rTop<start&&rTop>1;
   const endEdge=Math.min(rBottom,journeyTop-y);
   active=rTop<=1&&endEdge>1;
   visible=(enters||active)&&!document.hidden;
   const nextMode=active?'full':enters?'expand':'hidden';
   if(mode.current!==nextMode){mode.current=nextMode;setFull(active);stage!.dataset.phase=nextMode;if(nextMode!=='hidden')window.dispatchEvent(new Event('engineering-enter'));}
   target=active&&endEdge<=h?1:clamp(-rTop/Math.max(1,trackHeight-viewportHeight));rawProgress.current=target;
   // Prepare the first frame while the card is approaching the viewport.
   state.current.visible=(active||(close&&(target===0||target===1)))&&!document.hidden;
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
   if(!active||!wasActive||!liveActive.current||mq.matches||directSeek.current||Math.abs(gap)>.08||target===0||target===1)shown=target;
   else{
    const tau=gap<0?24:40;
    shown+=gap*(-Math.expm1(-dt/tau));
    if(Math.abs(target-shown)<.00035)shown=target;
   }
   directSeek.current=false;wasActive=active;
   const i=chapterAt(shown);
   const p=mq.matches?shots[i][0]:shown;
   const changed=Math.abs(p-state.current.progress)>.000001;
   state.current.progress=p;
   if(i!==lastChapter){lastChapter=i;setChapter(i);range.current?.setAttribute('aria-valuetext',shots[i][1]);}
   if(visible&&shown!==lastPaint){
    lastPaint=shown;
    if(fill.current)fill.current.style.transform='scaleX('+shown+')';
    const value=Math.round(shown*1000);
    if(range.current&&value!==lastRange){lastRange=value;range.current.value=String(value);}
   }
   if(state.current.visible&&(changed||!wasRenderVisible))invalidate.current();
   frameStrip.current?.update(p,wasNear&&!liveActive.current&&!mq.matches&&!document.hidden);
   wasRenderVisible=state.current.visible;
   if(active&&liveActive.current&&!document.hidden&&shown!==target&&!mq.matches)raf=requestAnimationFrame(update);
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
  if(reduced){seek(shots[Math.min(8,chapter+1)][0]);return;}
  const start=rawProgress.current>=.995?0:rawProgress.current;let time=0;
  setPlaying(true);
  const tick=(t:number)=>{if(!time)time=t;const p=clamp(start+(t-time)/36000);if(track.current)goTo(track.current,p,false);if(p<1)playRaf.current=requestAnimationFrame(tick);else stop();};
  playRaf.current=requestAnimationFrame(tick);
 };
 useEffect(()=>{
  if(!near)return;
  // Only the adjacent chapter posters are useful; let the atlas loader
  // own the network budget for the actual film.
  const images=[chapter-1,chapter+1].filter(i=>i>=0&&i<shots.length).map(i=>{
   const img=new Image();img.fetchPriority='low';img.decoding='async';img.src=poster(i);return img;
  });
  return()=>{images.length=0;};
 },[near,chapter]);
 const useLive=liveMounted&&liveAllowed&&!failed;
 const showLive=full&&useLive&&liveReady;
 const showFrames=full&&!showLive&&framesReady&&!reduced;
 useEffect(()=>{
  liveActive.current=showLive;
  frameStrip.current?.update(state.current.progress,near&&!showLive&&!reduced&&!document.hidden);
 },[showLive,near,reduced]);
 const shot=shots[chapter];
 return <>
  <section ref={track} id="engineering-track" className="engineering-track" aria-label="Interactive engineering film"><span className="engineering-viewport-probe" aria-hidden="true"/></section>
  {createPortal(<div ref={frame} className="engineering-stage" data-phase="hidden" data-renderer={showLive?'webgl':showFrames?'frames':'poster'} aria-hidden={!full}>
   <div className="engineering-stage-picture"><img src={poster(chapter)} alt="" decoding="async" />
    <canvas ref={filmCanvas} className="engineering-frame-canvas" style={{opacity:showFrames?1:0}} aria-hidden="true"/>
    {useLive&&<div className="engineering-live" style={{opacity:showLive?1:0}}><SceneBoundary onFailure={onFailure}><React.Suspense fallback={null}><Scene state={state} invalidate={invalidate} onReady={onReady} onFailure={onFailure}/></React.Suspense></SceneBoundary></div>}
   </div>
   <div className="engineering-stage-ui" inert={!full}>
    <header><span className="engineering-label">Engineering journey</span><div><button onClick={play}>{reduced?'Next shot':playing?'Pause': 'Play film'}</button><button onClick={skip}>Skip to academic journey</button></div></header>
    <div className="engineering-stage-copy" key={chapter}>
     <span>{shot[2]}</span><h2>{shot[3]} <em>{shot[4]}</em></h2><p>{shot[5]}</p>
    </div>
    <footer><div className="engineering-stage-counter"><span>{String(chapter+1).padStart(2,'0')} / 09</span><span>Scroll to explore ↓</span></div>
     <div className="engineering-stage-range"><div ref={fill}/><input ref={range} aria-label="Engineering film position" type="range" min="0" max="1000" defaultValue="0" onPointerDown={stop} onChange={e=>seek(+e.currentTarget.value/1000)}/></div>
     <nav aria-label="Engineering film chapters">{shots.map((s,i)=><button key={s[1]} aria-label={s[1]} aria-current={i===chapter} onClick={()=>seek(s[0])}>{s[1]}</button>)}</nav>
    </footer>
   </div>
  </div>,document.body)}
 </>;
}
