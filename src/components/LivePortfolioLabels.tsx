import React, {useEffect, useMemo, useRef, useState} from 'react';
import {getDynamicGreetings, getLocalHour24, getNextGreetingIndex} from '../utils/dynamicGreeting';

// Only visible labels need timers. Keep them outside App so clock ticks
// never reconcile the navigation, cinematic stage or long portfolio galleries.
function useVisibleInterval(ref: React.RefObject<HTMLElement | null>, callback: () => void, interval: number) {
  const latest = useRef(callback);
  latest.current = callback;
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let timer = 0;
    let visible = false;
    const sync = () => {
      window.clearInterval(timer);
      timer = 0;
      if (visible && !document.hidden) {
        latest.current();
        timer = window.setInterval(() => latest.current(), interval);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (visible !== entry.isIntersecting) { visible = entry.isIntersecting; sync(); }
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    return () => { observer.disconnect(); window.clearInterval(timer); document.removeEventListener('visibilitychange', sync); };
  }, [ref, interval]);
}
const formatter = new Intl.DateTimeFormat('en-IN', {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true});
const clockText = () => formatter.format(new Date()).toUpperCase() + ' IST';
export function LocalClock({location}: {location: string}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [time, setTime] = useState(clockText);
  useVisibleInterval(ref, () => setTime(clockText()), 1000);
  return <span ref={ref}>{location} · {time}</span>;
}
export function HeroGreeting({visitCount, isOffline, isMobile}: {visitCount:number;isOffline:boolean;isMobile:boolean}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [hour,setHour] = useState(getLocalHour24);
  const [index,setIndex] = useState(0);
  const greetings = useMemo(() => getDynamicGreetings({now:new Date(), timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone, locale:navigator.language,visitCount,isOffline,isMobile}), [hour,visitCount,isOffline,isMobile]);
  useVisibleInterval(ref, () => {
    setHour(getLocalHour24());
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setIndex(i => getNextGreetingIndex(i,greetings.length));
  }, 4200);
  const active = greetings[index % greetings.length] || 'Welcome in';
  return <span ref={ref} className="hero-greeting-line" aria-live="polite">
    <span key={active} className="hero-greeting-text">{active}</span>
    <span className="hero-attribution-sep" aria-hidden="true">·</span>
    <LocalClock location="Bankura, IN"/>
  </span>;
}
const roles = [
  'AI & Embedded Systems Engineer · Edge Computer Vision',
  'B.E. CSE (AI & ML) @ Chandigarh University · CGPA 8.135',
  'ESP32 Telemetry · EfficientNet-B3 · Algorithmic C++'
];
export function RotatingRole() {
  const ref = useRef<HTMLDivElement>(null);
  const [index,setIndex] = useState(0);
  useVisibleInterval(ref, () => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setIndex(i => (i+1)%roles.length);
  }, 3800);
  return <div ref={ref} className="about-dossier-title">{roles[index]}</div>;
}
