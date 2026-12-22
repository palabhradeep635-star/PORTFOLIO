import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { isWrappedCampaignBannerActive, WRAPPED_2026_CONFIG } from '../features/wrapped/2026/wrapped.config';
import './winter-frost.css';

const prefix = '/frost/';
type Particle = { x: number; y: number; vx: number; vy: number; r: number; ttl: number; spin: number; angle: number };
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const sprite = (name: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image(); image.decoding = 'async';
  image.onload = () => resolve(image); image.onerror = reject; image.src = prefix + name + '.webp';
});

/** Tiny seasonal scene attached to the existing glass navbar, including its compact state. */
export function WinterFrost({ enabled, onLaunchWrapped }: { enabled: boolean; onLaunchWrapped: () => void }) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const spillCanvas = useRef<HTMLCanvasElement>(null), gift = useRef<HTMLButtonElement>(null);
  const [season, setSeason] = useState(() => isWrappedCampaignBannerActive());
  useEffect(() => {
    if (!season) return;
    const ms = Date.parse(WRAPPED_2026_CONFIG.endTimestampISO) - Date.now() + 1;
    const timer = window.setTimeout(() => setSeason(isWrappedCampaignBannerActive()), Math.min(Math.max(ms, 0), 2_147_000_000));
    return () => clearTimeout(timer);
  }, [season]);

  useEffect(() => {
    if (!enabled || !season || !host.current || !canvas.current || !spillCanvas.current) return;
    const el = host.current, surface = canvas.current, overflow = spillCanvas.current, giftButton = gift.current;
    const bar = el.parentElement!;
    const ctx = surface.getContext('2d', { alpha: true }), fx = overflow.getContext('2d', { alpha: true });
    if (!ctx || !fx) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const low = matchMedia('(pointer: coarse)').matches || nav.connection?.saveData || (nav.deviceMemory ?? 4) <= 4 || document.documentElement.dataset.perfTier === 'low';
    let disposed = false, ready = false, visible = false, raf = 0, last = 0, lastScroll = -Infinity;
    let fullW = 0, laneW = 0, inset = 0, h = 0, ground = 0, step = 5, snow = new Float32Array(0);
    let tractor: HTMLImageElement[] = [], tree: HTMLImageElement, gifts: HTMLImageElement;
    let tractorX = 0, tractorW = 0, tractorH = 0, treeH = 0, giftW = 0, giftH = 0;
    let velocity = 0, phase: 'park' | 'clear' | 'dump' | 'reverse' = 'park';
    let elapsed = 0, distance = 0, heap = 0, dropped = 0, flakeTime = 0, powderTime = 0, lastStats = -Infinity, hoverUntil = 0;
    let snowGradient: CanvasGradient, viewportW = 0, viewportH = 0, fxDirty = false;
    let spillRemainder = 0, spillOriginX = 0, spillOriginY = 0, deepest = 0;
    const powder: Particle[] = [], flakes: Particle[] = [], spill: Particle[] = [];
    const spillCap = low ? 42 : 105, flakeCap = low ? 8 : 17;
    const startX = () => Math.min(laneW * .27, tractorW * 1.35 + 6);
    const stopX = () => laneW - tractorW * .47 - 1;

    function syncLane() {
      const nextInset = clamp(Number(bar.dataset.frostInset || 0), 0, fullW * .27);
      if (nextInset === inset && laneW > 0) return false;
      const previous = laneW;
      inset = nextInset; laneW = Math.max(80, fullW - inset * 2);
      if (previous > 0) tractorX = clamp(tractorX / previous * laneW, startX(), stopX());
      step = laneW / Math.max(1, snow.length - 1);
      if (giftButton) {
        giftButton.style.width = giftW + 8 + 'px'; giftButton.style.height = giftH + 4 + 'px';
        giftButton.style.right = (inset + 24) + 'px'; giftButton.style.top = ground - giftH - 2 + 'px';
      }
      return true;
    }
    function shape(image: HTMLImageElement, x: number, y: number, width: number, height: number, angle = 0) {
      ctx!.save(); ctx!.translate(x, y); if (angle) ctx!.rotate(angle);
      ctx!.drawImage(image, -width / 2, -height, width, height); ctx!.restore();
    }
    function measure() {
      if (disposed || !ready) return;
      const nextW = Math.round(el.clientWidth), nextH = Math.round(el.clientHeight);
      if (!nextW || !nextH) return;
      if (fullW === nextW && h === nextH) {syncLane(); return;}
      const oldSnow = snow, oldLane = laneW;
      fullW = nextW; h = nextH; const mobile = fullW < 560;
      const ratio = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);
      surface.width = Math.round(fullW * ratio); surface.height = Math.round(h * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0); ctx!.imageSmoothingEnabled = true; ctx!.imageSmoothingQuality = 'high';
      ground = h - 2;
      tractorW = mobile ? 29 : 38; tractorH = tractorW * tractor[0].height / tractor[0].width;
      treeH = mobile ? 19 : 26; giftW = mobile ? 19 : 26; giftH = giftW * gifts.height / gifts.width;
      snow = new Float32Array(Math.ceil(fullW / 5) + 1);
      for (let i = 0; i < snow.length; i++) snow[i] = oldSnow.length ? oldSnow[Math.round(i / (snow.length - 1) * (oldSnow.length - 1))] : 1.7 + .54 * Math.sin(i * .71) + .3 * Math.cos(i * 1.4);
      laneW = oldLane; inset = -1; syncLane();
      if (!oldLane) tractorX = startX();
      snowGradient = ctx!.createLinearGradient(0, ground - 7, 0, ground + 1);
      snowGradient.addColorStop(0, '#fffdf4'); snowGradient.addColorStop(.6, '#e1e8ed'); snowGradient.addColorStop(1, '#a7b7c6');
      paint(0);
    }
    function ensureSpill() {
      const vw = document.documentElement.clientWidth, vh = window.innerHeight;
      if (vw !== viewportW || vh !== viewportH) {
        viewportW = vw; viewportH = vh;
        const ratio = Math.min(window.devicePixelRatio || 1, low ? 1 : 1.25);
        overflow.width = Math.round(vw * ratio); overflow.height = Math.round(vh * ratio);
        fx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      overflow.style.visibility = 'visible';
    }
    function spillSnow(amount: number) {
      // Keep fractional mass across frames; the total number of airborne pieces is bounded.
      spillRemainder += amount / 4.7;
      const count = Math.min(Math.floor(spillRemainder), spillCap - spill.length);
      if (count <= 0) return;
      spillRemainder -= count;
      ensureSpill();
      for (let i = 0; i < count; i++) {
        const r = .85 + Math.random() * 2.25;
        spill.push({ x: spillOriginX + (Math.random() - .4) * 8, y: spillOriginY - Math.random() * 5,
          vx: (Math.random() - .64) * (low ? 110 : 185), vy: -12 + Math.random() * 23,
          r, ttl: 9, spin: (Math.random() - .5) * 5, angle: Math.random() * Math.PI });
      }
      dropped += count;
    }
    function beginDump() {
      phase = 'dump'; elapsed = 0; velocity = 0; spillRemainder = 0;
      const rect = el.getBoundingClientRect();
      spillOriginX = rect.left + inset + laneW - 2;
      spillOriginY = rect.top + ground - 1;
    }
    function simulate(dt: number) {
      elapsed += dt;
      const maxDepth = fullW < 560 ? 3.7 : 4.6;
      for (let i = 0; i < snow.length; i++) snow[i] = Math.min(maxDepth, snow[i] + dt * (.23 + .08 * Math.sin(i * .43)));
      flakeTime += dt;
      if (flakeTime > (low ? .28 : .16) && flakes.length < flakeCap) {
        flakeTime = 0; flakes.push({ x: Math.random() * laneW, y: -2, vx: -2 + Math.random() * 5, vy: 14 + Math.random() * 12, r: .45 + Math.random() * .65, ttl: 6, angle: 0, spin: 0 });
      }
      for (let i = flakes.length - 1; i >= 0; i--) {
        const p = flakes[i]; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y >= ground - 1 || p.x < 0 || p.x > laneW) {
          if (p.y >= ground - 1) {const cell = clamp(Math.round(p.x / step), 0, snow.length - 1);snow[cell] = Math.min(maxDepth, snow[cell] + p.r * .25);}
          flakes.splice(i, 1);
        }
      }
      if (phase === 'park' && elapsed > 2.5) { phase = 'clear'; elapsed = 0; }
      const before = tractorX, mobile = fullW < 560;
      if (phase === 'clear') {
        // Approximate resistive load: a larger ploughed snow mass reduces available speed.
        const capacity = Math.max(120, laneW * 1.65);
        const loadFactor = 1 / (1 + heap / capacity * .75);
        const remaining = Math.max(0, stopX() - tractorX);
        const target = Math.min((mobile ? 65 : 116) * loadFactor, Math.sqrt(2 * 220 * remaining));
        velocity += (target - velocity) * (1 - Math.exp(-dt * 5));
        tractorX = Math.min(stopX(), tractorX + Math.max(0, velocity) * dt);
        const lo = Math.max(0, Math.floor((before + tractorW * .44) / step));
        const hi = Math.min(snow.length - 1, Math.ceil((tractorX + tractorW * .47) / step));
        for (let i = lo; i <= hi; i++) {const removed = Math.max(0, snow[i] - .18);heap += removed * step;snow[i] -= removed;}
        powderTime += dt;
        if (heap > 18 && powderTime > .18 && powder.length < 9) {
          powderTime = 0; powder.push({x: tractorX + tractorW * .47, y: ground - 2, vx: 8 + Math.random() * 8, vy: -8 - Math.random() * 8, r: .65, ttl: .4, spin: 0, angle: 0});
        }
        if (remaining < .25 || tractorX >= stopX() - .15) {tractorX = stopX();beginDump();}
      } else if (phase === 'dump') {
        const released = Math.min(heap, dt * Math.max(70, heap * 3.5));
        heap -= released; if (released > 0) spillSnow(released);
        if (elapsed > .85 && heap < 5) { heap = 0; phase = 'reverse'; elapsed = 0; }
      } else if (phase === 'reverse') {
        // A real plough backs up in reverse gear. No snapping, mirroring or turning on a narrow rail.
        const remaining = Math.max(0, tractorX - startX());
        const target = -Math.min(mobile ? 53 : 90, Math.sqrt(2 * 190 * remaining));
        velocity += (target - velocity) * (1 - Math.exp(-dt * 5));
        tractorX = Math.max(startX(), tractorX + Math.min(0, velocity) * dt);
        if (remaining < .25 || tractorX <= startX() + .15) {tractorX = startX();velocity = 0;phase = 'park';elapsed = 0;}
      } else velocity = 0;
      distance += tractorX - before; // signed wheel rotation; reverses with the gear
      for (let i = powder.length - 1; i >= 0; i--) {
        const p = powder[i];p.vy += 100 * dt;p.x += p.vx * dt;p.y += p.vy * dt;p.ttl -= dt;
        if(p.ttl <= 0 || p.y > ground) powder.splice(i,1);
      }
    }
    function simulateSpill(dt: number) {
      for (let i = spill.length - 1; i >= 0; i--) {
        const p = spill[i];
        // Gravity with air resistance and slight variable wind, no local-canvas clipping.
        p.vy += (145 + p.r * 24 - p.vy * .24) * dt;
        p.vx += (Math.sin(p.y * .022 + p.angle) * 18 - p.vx * .20) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.angle += p.spin * dt; p.ttl -= dt;
        deepest = Math.max(deepest, p.y);
        if (p.y > viewportH + 5 || p.ttl <= 0 || p.x < -40 || p.x > viewportW + 40) spill.splice(i, 1);
      }
    }
    function paintSpill() {
      if (!spill.length && !fxDirty) return;
      if (spill.length) ensureSpill();
      fx!.clearRect(0, 0, viewportW, viewportH);
      for (const p of spill) {
        fx!.globalAlpha = .88; fx!.fillStyle = '#f8fbff';
        fx!.beginPath(); fx!.ellipse(p.x, p.y, p.r, p.r * .70, p.angle, 0, Math.PI * 2); fx!.fill();
        if (p.r > 2) {fx!.globalAlpha = .28; fx!.fillStyle = '#9baec0';fx!.beginPath();fx!.ellipse(p.x + .4,p.y + .7,p.r*.64,p.r*.36,p.angle,0,Math.PI*2);fx!.fill();}
      }
      fx!.globalAlpha = 1;
      fxDirty = spill.length > 0;
      if (!fxDirty) overflow.style.visibility = 'hidden';
    }
    function shadow(x: number, width: number) {
      ctx!.fillStyle = 'rgba(3,9,15,.24)';ctx!.beginPath();ctx!.ellipse(x, ground, width / 2, .9, 0, 0, Math.PI * 2);ctx!.fill();
    }
    function paint(time: number) {
      if (!ready || !fullW || !h) return;
      ctx!.clearRect(0, 0, fullW, h);ctx!.save();ctx!.translate(inset,0);
      // The existing rule/glass rim is the ground: never a separate suspended shelf.
      ctx!.fillStyle = snowGradient;ctx!.beginPath();ctx!.moveTo(0,ground+.55);ctx!.lineTo(0,ground-snow[0]);
      for(let i=1;i<snow.length;i++) {const x=i*step,prev=(i-1)*step;ctx!.quadraticCurveTo(prev,ground-snow[i-1],(prev+x)/2,ground-(snow[i-1]+snow[i])/2);}
      ctx!.lineTo(laneW,ground-snow[snow.length-1]);ctx!.lineTo(laneW,ground+.55);ctx!.closePath();ctx!.fill();
      const mobile = fullW < 560, still = reduce.matches, sway = still ? 0 : Math.sin(time * .0015) * .016;
      const treeWidth = treeH * tree.width / tree.height, leftTree = 13, rightTree = laneW - 13;
      shadow(leftTree,treeWidth);shape(tree,leftTree,ground,treeWidth,treeH,sway);
      shadow(rightTree,treeWidth);shape(tree,rightTree,ground,treeWidth*.88,treeH*.88,-sway);
      if(!mobile) shape(tree, 32, ground, treeWidth*.66, treeH*.66, -sway);
      const giftX=laneW-24-(giftW+8)/2;
      shadow(giftX,giftW);
      const lift=!still&&time<hoverUntil?Math.sin((hoverUntil-time)/450*Math.PI)*1.5:0;
      shape(gifts,giftX,ground-lift,giftW,giftH);
      const front=tractorX+tractorW*.46;
      if(heap>2) {
        const height=Math.min(mobile?6:7,1+Math.sqrt(heap)*.19),length=Math.min(mobile?10:15,3+Math.sqrt(heap)*.48);
        ctx!.fillStyle=snowGradient;ctx!.beginPath();ctx!.moveTo(front-1,ground);
        ctx!.quadraticCurveTo(front+length*.15,ground-height*1.42,front+length*.54,ground-height*.55);
        ctx!.quadraticCurveTo(front+length*.82,ground-height*.3,Math.min(laneW,front+length),ground);ctx!.closePath();ctx!.fill();
      }
      shadow(tractorX,tractorW*.85);
      const wheelPhase=Math.floor(distance/Math.max(.45,tractorW*.018));
      const frameIndex=((wheelPhase%tractor.length)+tractor.length)%tractor.length;
      // All four orthographic frames share a common ground contact; no vertical bob or tilt.
      shape(tractor[frameIndex],tractorX,ground+.15,tractorW,tractorH);
      ctx!.fillStyle='#fffdf7';
      for(const p of flakes){ctx!.globalAlpha=.58;ctx!.beginPath();ctx!.arc(p.x,p.y,p.r,0,Math.PI*2);ctx!.fill();}
      for(const p of powder){ctx!.globalAlpha=Math.min(1,p.ttl*3);ctx!.beginPath();ctx!.arc(p.x,p.y,p.r,0,Math.PI*2);ctx!.fill();}
      ctx!.globalAlpha=1;ctx!.restore();
      if(time-lastStats>250||el.dataset.phase!==phase){
        lastStats=time;el.dataset.phase=phase;el.dataset.dropped=String(dropped);el.dataset.snow=String(Math.round(snow.reduce((a,b)=>a+b,0)));
        el.dataset.speed=String(Math.round(velocity*10)/10);el.dataset.payload=String(Math.round(heap));el.dataset.lane=String(Math.round(laneW));el.dataset.spillDepth=String(Math.round(deepest));el.dataset.tractorX=String(Math.round(tractorX*10)/10);
      }
    }
    const tick=(now:number)=>{
      raf=0;if(disposed||!visible||reduce.matches)return;
      if(!last)last=now;const ms=now-last, interval=low?1000/30:1000/60;
      if(ms>=interval-1){
        last=now;const dt=Math.min(.1,ms/1000);syncLane();
        // Keep the tiny scene attached while scrolling, but yield physics to the main
        // cinematic scrub and other page animations during a fast scroll burst.
        if(now-lastScroll>120) simulate(dt);
        simulateSpill(dt);paint(now);paintSpill();
      }
      raf=requestAnimationFrame(tick);
    };
    function updateVisibility(){
      if(disposed||!ready)return;
      const show=bar.dataset.navHidden!=='true'&&!document.hidden;
      if(show===visible)return;
      visible=show;el.dataset.active=String(show);
      if(giftButton){giftButton.tabIndex=show?0:-1;giftButton.style.pointerEvents=show?'auto':'none';}
      el.style.opacity=show?'1':'0';
      if(!show){cancelAnimationFrame(raf);raf=0;last=0;spill.length=0;paintSpill();}
      else{measure();syncLane();paint(performance.now());if(!reduce.matches&&!raf)raf=requestAnimationFrame(tick);}
    }
    function preferences(){cancelAnimationFrame(raf);raf=0;last=0;if(visible){if(reduce.matches){spill.length=0;paintSpill();}syncLane();paint(performance.now());if(!reduce.matches)raf=requestAnimationFrame(tick);}}
    const onScroll=()=>{lastScroll=performance.now();if(reduce.matches&&visible){syncLane();paint(lastScroll);}};
    const bump=()=>{if(!reduce.matches)hoverUntil=performance.now()+450;};
    const resize=new ResizeObserver(measure);
    const mutation=new MutationObserver(()=>{updateVisibility();if(reduce.matches&&visible){syncLane();paint(performance.now());}});
    Promise.all([sprite('tractor-ground-0'),sprite('tractor-ground-1'),sprite('tractor-ground-2'),sprite('tractor-ground-3'),sprite('tree'),sprite('gifts')]).then(images=>{
      if(disposed)return;tractor=images.slice(0,4);tree=images[4];gifts=images[5];ready=true;
      resize.observe(el);mutation.observe(bar,{attributes:true,attributeFilter:['data-nav-hidden','data-frost-inset']});measure();updateVisibility();
    }).catch(()=>{if(!disposed)el.dataset.error='assets';});
    window.addEventListener('scroll',onScroll,{passive:true});document.addEventListener('visibilitychange',updateVisibility);reduce.addEventListener('change',preferences);
    giftButton?.addEventListener('pointerenter',bump);giftButton?.addEventListener('focus',bump);
    return()=>{disposed=true;cancelAnimationFrame(raf);resize.disconnect();mutation.disconnect();window.removeEventListener('scroll',onScroll);document.removeEventListener('visibilitychange',updateVisibility);reduce.removeEventListener('change',preferences);giftButton?.removeEventListener('pointerenter',bump);giftButton?.removeEventListener('focus',bump);el.style.opacity='0';overflow.style.visibility='hidden';};
  },[enabled,season]);

  if(!enabled||!season)return null;
  return <>
    <div ref={host} className="winter-frost" data-active="false">
      <canvas ref={canvas} aria-hidden="true"/>
      <button ref={gift} className="winter-frost-gift" aria-label="Open Career Wrapped from the Christmas gifts" title="Open Career Wrapped ’26" type="button" tabIndex={-1} onClick={onLaunchWrapped}/>
    </div>
    {createPortal(<canvas ref={spillCanvas} className="winter-frost-spill" aria-hidden="true"/>,document.body)}
  </>;
}
