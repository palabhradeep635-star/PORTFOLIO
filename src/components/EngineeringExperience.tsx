import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { FilmState } from './EngineeringJourneyFilm';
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
const poster=(n:number)=>ASSET+'shot-'+n+'.webp';
function goTo(element:HTMLElement,p=0,smooth=true){
 const rect=element.getBoundingClientRect();
 const travel=Math.max(0,rect.height-window.innerHeight);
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
 const track=useRef<HTMLElement>(null),frame=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null),fill=useRef<HTMLDivElement>(null),range=useRef<HTMLInputElement>(null);
 const state=useRef<FilmState>({progress:0,visible:false}),invalidate=useRef(()=>{});
 const mode=useRef('hidden'),playRaf=useRef(0),updateRef=useRef(()=>{});
 const [chapter,setChapter]=useState(0),[near,setNear]=useState(false),[full,setFull]=useState(false),[liveAllowed,setLiveAllowed]=useState(false),[liveReady,setLiveReady]=useState(false),[failed,setFailed]=useState(false),[videoReady,setVideoReady]=useState(false),[videoFailed,setVideoFailed]=useState(false),[playing,setPlaying]=useState(false),[reduced,setReduced]=useState(false);
 const onReady=useCallback(()=>setLiveReady(true),[]);
 const onFailure=useCallback(()=>{setLiveReady(false);setFailed(true)},[]);
 const stop=useCallback(()=>{cancelAnimationFrame(playRaf.current);playRaf.current=0;setPlaying(false)},[]);
 const seekVideo=useCallback(()=>{
  const v=video.current;if(!v||v.readyState<1||v.seeking||!Number.isFinite(v.duration))return;
  const to=Math.min(v.duration-.045,Math.max(0,state.current.progress*v.duration));
  if(Math.abs(v.currentTime-to)>.045)v.currentTime=to;
 },[]);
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
  let raf=0,lastChapter=-1,wasNear=false;
  function update(){
   raf=0;
   const r=el!.getBoundingClientRect(),a=anchor!.getBoundingClientRect(),h=window.innerHeight,w=document.documentElement.clientWidth;
   const close=r.top<h*1.7&&r.bottom>-h*.5;
   if(close!==wasNear){wasNear=close;setNear(close);if(!close){setLiveReady(false);setVideoReady(false);}}
   const start=Math.max(1,r.top-a.top+Math.min(h*.12,100));
   const enters=r.top<start&&r.top>1;
   const endEdge=Math.min(r.bottom,el!.nextElementSibling?.getBoundingClientRect().top??r.bottom);
   const active=r.top<=1&&endEdge>0;
   const visible=(enters||active)&&!document.hidden;
   const nextMode=active?'full':enters?'expand':'hidden';
   if(mode.current!==nextMode){mode.current=nextMode;setFull(active);stage!.dataset.phase=nextMode;if(nextMode!=='hidden')window.dispatchEvent(new Event('engineering-enter'));}
   const p=clamp(-r.top/Math.max(1,r.height-h));
   state.current.progress=mq.matches?shots[chapterAt(p)][0]:p;
   state.current.visible=active&&!document.hidden;
   const i=chapterAt(p);if(i!==lastChapter){lastChapter=i;setChapter(i)}
   if(!visible){stage!.style.visibility='hidden';return}
   stage!.style.visibility='visible';
   const t=enters?clamp(1-r.top/start):1;
   const u=mq.matches?1:t*t*(3-2*t);
   const top=enters?a.top*(1-u):Math.min(0,endEdge-h);
   const left=enters?a.left*(1-u):0;
   const width=enters?a.width*(1-u)+w*u:w;
   const height=enters?a.height*(1-u)+h*u:h;
   stage!.style.transform='translate3d('+left+'px,'+top+'px,0)';
   stage!.style.width=width+'px';stage!.style.height=height+'px';stage!.style.borderRadius=28*(1-u)+'px';
   stage!.style.setProperty('--entry',String(clamp((u-.72)/.28)));
   if(fill.current)fill.current.style.transform='scaleX('+p+')';
   if(range.current){range.current.value=String(Math.round(p*1000));range.current.setAttribute('aria-valuetext',shots[i][1]);}
   seekVideo();invalidate.current();
  }
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};
  updateRef.current=schedule;
  const ro=new ResizeObserver(schedule);ro.observe(el);ro.observe(anchor);
  const change=()=>{capability();stop();schedule()};
  const onKey=(e:KeyboardEvent)=>{if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown','Escape'].includes(e.key))stop()};
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('wheel',stop,{passive:true});window.addEventListener('touchstart',stop,{passive:true});window.addEventListener('keydown',onKey);
  document.addEventListener('visibilitychange',change);mq.addEventListener('change',change);coarse.addEventListener('change',change);
  schedule();
  return()=>{cancelAnimationFrame(raf);cancelAnimationFrame(playRaf.current);ro.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('wheel',stop);window.removeEventListener('touchstart',stop);window.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',change);mq.removeEventListener('change',change);coarse.removeEventListener('change',change);};
 },[seekVideo,stop]);
 const seek=(p:number)=>{stop();if(track.current)goTo(track.current,p,false)};
 const skip=()=>{stop();const next=track.current?.nextElementSibling;if(next instanceof HTMLElement)next.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});};
 const play=()=>{
  if(playing){stop();return;}
  if(reduced){seek(shots[Math.min(8,chapter+1)][0]);return;}
  const start=state.current.progress>=.995?0:state.current.progress;let time=0;
  setPlaying(true);
  const tick=(t:number)=>{if(!time)time=t;const p=clamp(start+(t-time)/36000);if(track.current)goTo(track.current,p,false);if(p<1)playRaf.current=requestAnimationFrame(tick);else stop();};
  playRaf.current=requestAnimationFrame(tick);
 };
 useEffect(()=>{
  if(!near)return;
  const images=shots.map((_,i)=>{const img=new Image();img.src=poster(i);return img;});
  return()=>{images.length=0;};
 },[near]);
 const useLive=near&&liveAllowed&&!failed;
 const showLive=full&&useLive&&liveReady;
 const showVideo=full&&!showLive&&videoReady&&!videoFailed&&!reduced;
 const shot=shots[chapter];
 return <>
  <section ref={track} id="engineering-track" className="engineering-track" aria-label="Interactive engineering film"/>
  {createPortal(<div ref={frame} className="engineering-stage" data-phase="hidden" data-renderer={showLive?'webgl':showVideo?'video':'poster'} aria-hidden={!full}>
   <div className="engineering-stage-picture"><img src={poster(chapter)} alt="" decoding="async" />
    {near&&!videoFailed&&!reduced&&<video ref={video} src={ASSET+'journey.mp4'} muted playsInline preload="auto" aria-hidden="true"
     style={{opacity:showVideo?1:0}} onLoadedData={()=>{setVideoReady(true);seekVideo()}} onSeeked={seekVideo} onError={()=>{setVideoReady(false);setVideoFailed(true)}}/>}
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
