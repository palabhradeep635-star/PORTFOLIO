import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { isWrappedCampaignBannerActive, WRAPPED_2026_CONFIG } from '../features/wrapped/2026/wrapped.config';
import './winter-frost.css';
import { createFrostSurprises } from './frostSurprises';
import { paintCelebrationLights, paintCelebrationFireworks } from './frostCelebration';
import { isNewYearFrostActive, newYearPhase, newYearCountdownText } from './newYearFrost';
import { paintMidnightSpectacle } from './newYearSpectacle';
import { createPrepCrew, advancePrepCrew, prepCrewPose, PREP_COLUMNS, PREP_ROWS } from './frostPrepCrew';
import { santaGiftPhase } from './santaGiftPhase';
import { isChristmasSantaActive } from './frostSeason';
import { childrenBuilt, childrenPose, childrenPlayPose, CHILDREN_PLAY_COLUMNS, CHILDREN_PLAY_ROWS, CHILDREN_ATLAS_COLUMNS, CHILDREN_ATLAS_ROWS, createChildrenIdle, advanceChildrenIdle } from './frostChildrenTimeline';
import { accumulateSnow, advancePlough, advanceReverse, ploughCapacity, resampleMass, reverseTargetAfterDump, snowRenderDepth } from './frostSnowMass';
import { createRoofSnow, depositRoof, roofSnowDepth, stepRoof, tractorRoof } from './frostRoofSnow';
import { TRACTOR_DUMP_ATLAS as dumpAtlas } from './tractorDumpAtlas';
import { mechanicalRelease, tractorDumpMotion } from './tractorDumpMotion';
import { TRACTOR_TURN_ATLAS as turnAtlas } from './tractorTurnAtlas';
import { LEFT_FACING_FRAME, TURN_SECONDS, bucketLoadShape, shouldUnload, turnaroundMotion, type TractorHeading } from './tractorRouteMotion';

const prefix = '/frost/';
type Particle = { x: number; y: number; vx: number; vy: number; r: number; ttl: number; spin: number; angle: number };
type NavFlake = Particle & { style: number; alpha: number; seed: number };
type SnowParticle = Particle & { style: number; alpha: number; seed: number; floorInset: number };
type SettledSnow = { x: number; inset: number; r: number; age: number; life: number; alpha: number; vx: number; style: number };
/** Cache detailed soft-edged powder and sixfold ice crystals once; no expensive per-frame filters. */
function makeSnowSprites() {
  return Array.from({ length: 5 }, (_, kind) => {
    const c = document.createElement('canvas'); c.width = c.height = 72;
    const g = c.getContext('2d')!; g.translate(36, 36);
    if (kind < 3) {
      // Partial overlapping lobes give powder the soft silhouette of a tiny snow clump.
      const lobes = kind === 0 ? [[0,0,19]] : [[-9,-1,13],[8,2,14],[0,-9,12],[1,9,12]];
      for (const [x,y,r] of lobes) {
        const fill = g.createRadialGradient(x-3,y-3,0,x,y,r+4);
        fill.addColorStop(0,'rgba(255,255,255,.98)');fill.addColorStop(.48,'rgba(247,252,255,.87)');
        fill.addColorStop(.77,'rgba(207,225,240,.52)');fill.addColorStop(1,'rgba(207,225,240,0)');
        g.fillStyle=fill;g.beginPath();g.arc(x,y,r+4,0,Math.PI*2);g.fill();
      }
    } else {
      const halo=g.createRadialGradient(0,0,0,0,0,31);halo.addColorStop(0,'rgba(225,242,255,.34)');halo.addColorStop(1,'rgba(225,242,255,0)');
      g.fillStyle=halo;g.fillRect(-36,-36,72,72);g.lineCap='round';g.lineJoin='round';
      g.strokeStyle='#e6f3ff';g.lineWidth=kind===3?2.5:1.8;
      for(let i=0;i<6;i++){
        g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-28);
        for(const length of [14,22]){g.moveTo(0,-length);g.lineTo(-7,-length-6);g.moveTo(0,-length);g.lineTo(7,-length-6);}
        g.stroke();g.restore();
      }
      g.fillStyle='#fff';g.beginPath();g.arc(0,0,3.5,0,Math.PI*2);g.fill();
    }
    return c;
  });
}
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
    let fullW = 0, laneW = 0, inset = 0, h = 0, ground = 0, step = 5, snow = new Float64Array(0), driftProfile = new Float32Array(0);
    let tractor: HTMLImageElement[] = [], tree: HTMLImageElement, gifts: HTMLImageElement, children: HTMLImageElement | undefined, playChildren: HTMLImageElement | undefined, prepCrew: HTMLImageElement | undefined, santa: HTMLImageElement | undefined;
    let dumpSprite: HTMLImageElement | undefined,turnSprite:HTMLImageElement|undefined;
    const dumpBlend=document.createElement('canvas');
    dumpBlend.width=dumpAtlas.cellWidth;dumpBlend.height=dumpAtlas.cellHeight;
    const blendCtx=dumpBlend.getContext('2d',{alpha:true});
    let childrenTime=0, childrenFrame=0, rimLanded=0;
    const childrenIdle=createChildrenIdle();
    const prepState=createPrepCrew();let prepTime=0,prepFrame=0;
    let tractorX = 0, tractorW = 0, tractorH = 0, treeH = 0, giftW = 0, giftH = 0;
    let velocity = 0, phase: 'park' | 'clear' | 'dump' | 'watch' | 'turn' | 'return' = 'park';
    let heading:TractorHeading=1,turnOrigin=0;
    type IdleAction = 'rest' | 'lights' | 'steam' | 'nudge';
    let idleAction: IdleAction = 'rest', lastAction: IdleAction = 'rest', idleTime = 0, idleDuration = 1.1, idleOrigin = 0, idleTravel = 0, idleCount = 0;
    let parkDuration = 3.2, dumpDuration = 3.6, dumpMass = 0, dumpUnit = 1, steamTime = 0, reverseTarget=0, frontier=0;
    const random = (min: number, max: number) => min + Math.random() * (max - min);
    let elapsed = 0, distance = 0, heap = 0, dropped = 0, flakeTime = 0, powderTime = 0, lastStats = -Infinity, hoverUntil = 0;
    let snowGradient: CanvasGradient, viewportW = 0, viewportH = 0, fxDirty = false;
    let spillSizeDirty = true;
    let previousBounds: [number,number,number,number] | null = null;
    let spillRemainder=0,spillOriginX=0,spillOriginY=0,deepest=0,dumpRectLeft=0,dumpRectTop=0;
    const powder: Particle[] = [], flakes: NavFlake[] = [], spill: SnowParticle[] = [], steam: Particle[] = [];
    const landed: SettledSnow[] = [];
    const roofSnow=createRoofSnow();
    const snowSprites = makeSnowSprites();
    const surprises = createFrostSurprises(Boolean(low));
    const festive = surprises.state;
    let midnightCount=0,lastMidnightEvent=-1,signature=false;
    // Replaying the grand title on every navbar remount would distract visitors.
    const seenMidnight=()=>{try{return sessionStorage.getItem('portfolio-midnight-2027')==='1'}catch{return false}};
    const markMidnight=()=>{try{sessionStorage.setItem('portfolio-midnight-2027','1')}catch{}};
    const glowColors = ['#ffe6ae','#f8fbff','#b7e7dd','#ffd8ce'];
    let landedTotal = 0, meltedTotal = 0, fallenMass=0, dumpedMass=0, lastDumpX=0;
    const spillCap = low ? 42 : 105;
    const flakeLimit = () => Math.min(low ? 22 : 46, Math.max(10, Math.round(laneW / (low ? 20 : 27))));
    const startX = () => Math.min(laneW * .27, tractorW * 1.35 + 6);
    const stopX = () => laneW - tractorW * .47 - 1;
    const snowLimit = () => Math.min(ground * .18, fullW < 560 ? 4.5 : 6.5);
    const visibleDepth = (i:number) => snowRenderDepth(snow[i],step,Math.max(.1,snowLimit()));

    function syncLane() {
      const nextInset = clamp(Number(bar.dataset.frostInset || 0), 0, fullW * .27);
      if (nextInset === inset && laneW > 0) return false;
      const previous = laneW;
      inset = nextInset; laneW = Math.max(80, fullW - inset * 2);
      if (previous > 0) {
        tractorX = clamp(tractorX / previous * laneW, startX(), stopX());
        idleOrigin = clamp(idleOrigin / previous * laneW, startX(), stopX());
        reverseTarget=clamp(reverseTarget/previous*laneW,startX(),stopX());
        frontier=clamp(frontier/previous*laneW,startX(),stopX());
        turnOrigin=clamp(turnOrigin/previous*laneW,startX(),stopX());
        for(const clump of roofSnow.clumps)clump.x*=laneW/previous;
        for (const flake of flakes) flake.x *= laneW / previous;
      }
      step = laneW / Math.max(1, snow.length - 1);
      if (giftButton) {
        giftButton.style.width = giftW + 8 + 'px'; giftButton.style.height = giftH + 3 + 'px';
        giftButton.style.right = (inset + 24) + 'px'; giftButton.style.top = ground - giftH - 2 + 'px';
      }
      return true;
    }
    function shape(image: HTMLImageElement, x: number, y: number, width: number, height: number, angle = 0) {
      ctx!.save(); ctx!.translate(x, y); if (angle) ctx!.rotate(angle);
      ctx!.drawImage(image, -width / 2, -height, width, height); ctx!.restore();
    }
    const dumpMotion=()=>tractorDumpMotion(phase==='dump'?elapsed/dumpDuration:0);
    function projectedAttachment(name:'front'|'roofLeft'|'roofRight',frame:number,atlas:typeof dumpAtlas|typeof turnAtlas=dumpAtlas){
      const a=Math.floor(clamp(frame,0,atlas.frames-1)),b=Math.min(a+1,atlas.frames-1),t=frame-a;
      const from=atlas.poses[a][name],to=atlas.poses[b][name];
      return {x:tractorX+(from[0]+(to[0]-from[0])*t)*tractorW,
        y:ground+.15+(from[1]+(to[1]-from[1])*t)*tractorH};
    }
    const turnMotion=()=>turnaroundMotion(phase==='turn'?elapsed/TURN_SECONDS:0,heading,turnOrigin,tractorW,startX(),stopX());
    function currentRoof(){
      const isDump=phase==='dump'&&Boolean(dumpSprite),isTurn=(phase==='turn'||heading===-1)&&Boolean(turnSprite);
      if(!isDump&&!isTurn){
        const roof=tractorRoof(tractorX,tractorW,tractorH,ground,laneW);
        return heading===1?roof:{...roof,left:tractorX*2-roof.right,right:tractorX*2-roof.left};
      }
      const atlas=isDump?dumpAtlas:turnAtlas,f=isDump?dumpMotion().frame:phase==='turn'?turnMotion().frame:LEFT_FACING_FRAME;
      const a=projectedAttachment('roofLeft',f,atlas),b=projectedAttachment('roofRight',f,atlas);
      return {left:Math.min(a.x,b.x),right:Math.max(a.x,b.x),top:(a.y+b.y)*.5,ground,lane:laneW};
    }
    function drawTractorAtlas(image:HTMLImageElement|undefined,atlas:typeof dumpAtlas|typeof turnAtlas,frame:number){
      if(!image)return false;
      const a=Math.floor(clamp(frame,0,atlas.frames-1)),b=Math.min(a+1,atlas.frames-1),f=frame-a;
      const w=atlas.cellWidth,h=atlas.cellHeight,cols=atlas.columns;
      const dx=tractorX+atlas.xOffset*tractorW,dy=ground+.15+atlas.yOffset*tractorH;
      const dw=atlas.widthFactor*tractorW,dh=atlas.heightFactor*tractorH;
      if(!blendCtx||f<.02||f>.98||a===b){
        const index=f>.98?b:a;ctx!.drawImage(image,(index%cols)*w,Math.floor(index/cols)*h,w,h,dx,dy,dw,dh);
      }else{
        // One reusable, tiny compositing surface handles both true 3D atlases.
        if(dumpBlend.width!==w||dumpBlend.height!==h){dumpBlend.width=w;dumpBlend.height=h;}
        blendCtx.clearRect(0,0,w,h);blendCtx.globalCompositeOperation='source-over';blendCtx.globalAlpha=1-f;
        blendCtx.drawImage(image,(a%cols)*w,Math.floor(a/cols)*h,w,h,0,0,w,h);
        blendCtx.globalCompositeOperation='lighter';blendCtx.globalAlpha=f;
        blendCtx.drawImage(image,(b%cols)*w,Math.floor(b/cols)*h,w,h,0,0,w,h);
        blendCtx.globalAlpha=1;blendCtx.globalCompositeOperation='source-over';ctx!.drawImage(dumpBlend,dx,dy,dw,dh);
      }
      return true;
    }
    function measure() {
      if (disposed || !ready) return;
      const nextW = Math.round(el.clientWidth), nextH = Math.round(el.clientHeight);
      if (!nextW || !nextH) return;
      if (fullW === nextW && h === nextH) {syncLane(); return;}
      const oldSnow = snow, oldProfile = driftProfile, oldLane = laneW, oldGround=ground;
      fullW = nextW; h = nextH; const mobile = fullW < 560;
      const ratio = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);
      surface.width = Math.round(fullW * ratio); surface.height = Math.round(h * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0); ctx!.imageSmoothingEnabled = true; ctx!.imageSmoothingQuality = 'high';
      ground = h - 2;
      const tractorAspect=tractor[0].height/tractor[0].width;
      tractorW=Math.min(mobile?31:40,ground*.68/tractorAspect);tractorH=tractorW*tractorAspect;
      treeH=Math.min(ground*.44,mobile?16:20);giftW=mobile?18:22;giftH=giftW*gifts.height/gifts.width;
      if(oldGround)for(const clump of roofSnow.clumps)clump.y+=ground-oldGround;
      snow = resampleMass(oldSnow,Math.ceil(fullW / 5)+1);
      driftProfile = new Float32Array(snow.length);
      const initialStep=Math.max(80,fullW-2*clamp(Number(bar.dataset.frostInset||0),0,fullW*.27))/Math.max(1,snow.length-1);
      // Irregular broad drifts with smooth shoulders; no repeating sine-wave track.
      let a = random(0, 1), b = random(0, 1), end = Math.round(random(4, 13)), begin = 0;
      for (let i = 0; i < snow.length; i++) {
        const source = Math.round(i / (snow.length - 1) * (oldSnow.length - 1));
        if (oldSnow.length && oldProfile.length === oldSnow.length) {
          driftProfile[i] = oldProfile[source]; continue;
        }
        if (i >= end) {begin = end; end += Math.round(random(4, 15)); a = b; b = random(-.28, 1.15);}
        const t = (i - begin) / (end - begin), ease = t * t * (3 - 2 * t);
        driftProfile[i] = clamp(a + (b - a) * ease, 0, 1);
        snow[i] = Math.max(0, driftProfile[i] * 1.8 - .12 + random(-.13, .13))*initialStep;
      }
      laneW = oldLane; inset = -1; syncLane();
      if (!oldLane) {tractorX=startX();frontier=startX();}
      snowGradient = ctx!.createLinearGradient(0, ground - 7, 0, ground + 1);
      snowGradient.addColorStop(0, 'rgba(255,253,247,.98)'); snowGradient.addColorStop(.58, 'rgba(237,243,248,.93)'); snowGradient.addColorStop(1, 'rgba(163,185,201,.68)');
      paint(0);
    }
    function ensureSpill() {
      if (spillSizeDirty) {
        spillSizeDirty = false;
        const vw = document.documentElement.clientWidth, vh = window.innerHeight;
        if (vw !== viewportW || vh !== viewportH) {
        viewportW = vw; viewportH = vh;
        const ratio = Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5, Math.sqrt(3_000_000 / Math.max(1, vw * vh)));
        overflow.width = Math.round(vw * ratio); overflow.height = Math.round(vh * ratio);
        fx!.setTransform(ratio, 0, 0, ratio, 0, 0);
        previousBounds = null;
        }
      }
      if (overflow.style.visibility !== 'visible') overflow.style.visibility = 'visible';
    }
    function spillSnow(amount: number) {
      // Keep fractional mass across frames; the total number of airborne pieces is bounded.
      spillRemainder += amount / dumpUnit;
      const count = Math.min(Math.floor(spillRemainder), spillCap - spill.length);
      if (count <= 0) return;
      spillRemainder -= count;
      ensureSpill();
      for (let i = 0; i < count; i++) {
        const style = Math.random() < .21 ? 3 + Math.floor(Math.random() * 2) : Math.floor(Math.random() * 3);
        const r = style >= 3 ? random(1.4, 2.75) : random(.6, 2.4);
        spill.push({ x: spillOriginX + random(-4, 4), y: spillOriginY + random(-3, 1),
          vx: random(-.52,.52)*(low?38:48),vy:random(-5,18),
          r, ttl: 30, spin: random(-.8, .8), angle: Math.random() * Math.PI,
          style, alpha: random(.48, .95), seed: random(0, Math.PI * 2), floorInset: random(5, 15) });
      }
      dropped += count;
    }
    function beginDump() {
      phase = 'dump'; elapsed = 0; velocity = 0; spillRemainder = 0;
      dumpDuration=random(3.9,4.4); dumpMass = heap;
      dumpUnit=Math.max(.00001,heap/Math.min(spillCap,Math.max(heap<30?4:12,Math.round(heap/7))));
      resetIdle();
      const rect = el.getBoundingClientRect();
      lastDumpX=tractorX;reverseTarget=reverseTargetAfterDump(tractorX,startX(),stopX(),tractorW);
      if(tractorX>=stopX()-.25)frontier=startX();
      dumpRectLeft=rect.left;dumpRectTop=rect.top;
      spillOriginX=dumpRectLeft+inset+tractorX+tractorW*.47;spillOriginY=dumpRectTop+ground-tractorH*.15;
    }
    function resetIdle() {
      idleAction = 'rest'; idleTime = 0; idleDuration = random(.5, 1.35); idleOrigin = tractorX; idleTravel = 0; steamTime = 0;
    }
    function chooseIdle() {
      const actions: IdleAction[] = ['lights', 'steam'];
      const choices = actions.filter(action => action !== lastAction);
      idleAction = choices[Math.floor(Math.random() * choices.length)];
      lastAction = idleAction; idleCount++; idleTime = 0; idleOrigin = tractorX;
      idleDuration = idleAction === 'nudge' ? random(2.1, 3.0) : random(1.4, 2.3);
      idleTravel = Math.min(random(5, 10), phase === 'watch' ? tractorX - startX() : stopX() - tractorX);
      steamTime = 0;
    }
    function idle(dt: number) {
      idleTime += dt; velocity = 0;
      if (idleAction === 'nudge') {
        // Low-speed shunt, easing to a stop at both ends; never rotate or lift the tractor.
        const progress = clamp(idleTime / idleDuration, 0, 1);
        const offset = idleTravel * Math.sin(Math.PI * progress) ** 2 * (phase === 'watch' ? -1 : 1);
        const next = clamp(idleOrigin + offset, startX(), stopX());
        velocity = (next - tractorX) / Math.max(.001, dt); tractorX = next;
      } else if (idleAction === 'steam') {
        steamTime += dt;
        if (steamTime > .32 && steam.length < 6) {
          steamTime = 0;
          steam.push({x: tractorX + tractorW * .01, y: ground - tractorH * .69,
            vx: random(-3, 1), vy: random(-9, -5), r: .65, ttl: random(.65, 1.1), angle: 0, spin: 0});
        }
      }
      if (idleTime >= idleDuration) {
        if (idleAction === 'rest') chooseIdle();
        else resetIdle();
      }
    }
    function simulate(dt: number) {
      elapsed += dt;
      surprises.advance(dt, laneW, Boolean(isChristmasSantaActive() && santa && children && childrenBuilt(childrenTime)), isNewYearFrostActive(), isNewYearFrostActive());
      if(festive.kind==='newyear'&&festive.count!==lastMidnightEvent){lastMidnightEvent=festive.count;midnightCount++;signature=midnightCount===1&&!seenMidnight();if(signature)markMidnight();}
      const gust = festive.kind === 'flurry' ? Math.sin(Math.PI * festive.progress) * festive.direction * (low ? 9 : 16) : 0;
      fallenMass+=accumulateSnow(snow,driftProfile,step,dt);
      if(children)childrenTime += dt;
      if(prepCrew){prepTime+=dt;advancePrepCrew(prepState,prepTime,isNewYearFrostActive());}
      // Sparse snowfall across the whole glass capsule, behind all links.
      // Distinct depths/speeds, gentle turbulence and soft ice sprites.
      flakeTime += dt;
      const limit=flakeLimit(), cadence=Math.max(.085, (ground+4)/(19*limit));
      if (flakeTime >= cadence && flakes.length < limit) {
        flakeTime %= cadence;
        const style=Math.random()<.23?3+Math.floor(Math.random()*2):Math.floor(Math.random()*3);
        flakes.push({ x:random(3,laneW-3),y:-3,vx:random(-4,4),vy:random(11,25),
          r:random(.45,1.05),ttl:8,angle:random(0,Math.PI),spin:random(-.75,.75),style,alpha:random(.36,.78),seed:random(0,Math.PI*2)});
      }
      const roofBefore=currentRoof();
      for (let i = flakes.length - 1; i >= 0; i--) {
        const p = flakes[i];
        const previousY=p.y;
        p.vx += (Math.sin(p.y*.16+p.seed)*5 + gust-p.vx*.65)*dt;
        p.x += p.vx*dt; p.y += p.vy*dt; p.angle+=p.spin*dt; p.ttl-=dt;
        const cell=clamp(Math.round(p.x / step),0,snow.length-1);
        const roofY=roofBefore.top-roofSnowDepth(roofSnow.mass,roofBefore.right-roofBefore.left);
        if(previousY<=roofY&&p.y>=roofY&&p.x>=roofBefore.left&&p.x<=roofBefore.right){
          const mass=p.r*.28*step;depositRoof(roofSnow,mass);fallenMass+=mass;flakes.splice(i,1);continue;
        }
        const edge=ground-Math.max(.4,visibleDepth(cell)-.25);
        if(p.y>=edge || p.x<2 || p.x>laneW-2 || p.ttl<=0){
          if(p.y>=edge && p.x>=2 && p.x<=laneW-2){
            const deposit=p.r*.28*step;snow[cell]+=deposit;fallenMass+=deposit;
            rimLanded++;
          }
          flakes.splice(i,1);
        }
      }
      if (phase === 'park' && elapsed > parkDuration && idleAction !== 'nudge') { phase = 'clear'; elapsed = 0; resetIdle(); }
      const before=tractorX, previousVelocity=velocity, mobile=fullW<560;
      if (phase === 'clear') {
        // The bucket has physically fixed capacity, independent of the lane length.
        // Read the braking horizon ahead so full-capacity stops are gradual even mid-lane.
        const sweep=advancePlough(snow,step,tractorX,velocity,heap,tractorW,stopX(),dt,mobile,frontier);
        tractorX=sweep.x;velocity=sweep.velocity;heap=sweep.heap;frontier=Math.max(frontier,tractorX);
        powderTime += dt;
        if (heap > 18 && powderTime > .18 && powder.length < 9) {
          powderTime = 0; powder.push({x: tractorX + tractorW * .47, y: ground - 2, vx: 8 + Math.random() * 8, vy: -8 - Math.random() * 8, r: .65, ttl: .4, spin: 0, angle: 0});
        }
        if(shouldUnload(sweep.full,sweep.edge)){
          // At the far edge always pour the remaining load, even a partial bucket.
          // Mid-lane unloading still occurs only on capacity.
          if(sweep.edge&&!sweep.full)tractorX=stopX();
          beginDump();
        }
      } else if (phase === 'dump') {
        const motion=dumpMotion();
        const released=mechanicalRelease(heap,dumpMass,elapsed/dumpDuration);
        heap-=released;
        if(released>0){
          const lip=dumpSprite?projectedAttachment('front',motion.frame):{x:tractorX+tractorW*.47,y:ground-tractorH*.15};
          spillOriginX=dumpRectLeft+inset+lip.x;spillOriginY=dumpRectTop+lip.y;
          dumpedMass+=released;spillSnow(released);
        }
        // Return the empty blade and chassis all the way to their forward pose.
        // Snow starts falling only after the blade has begun its downward pivot.
        if(elapsed>=dumpDuration&&heap<.001){dumpedMass+=heap;heap=0;phase='watch';elapsed=0;resetIdle();}
      } else if (phase === 'watch') {
        idle(dt);
        // Turn the whole grounded vehicle before returning front-first.
        if(elapsed>1.0){phase='turn';elapsed=0;turnOrigin=tractorX;velocity=0;resetIdle();}
      } else if (phase==='turn'){
        const turn=turnMotion();tractorX=turn.x;velocity=(tractorX-before)/Math.max(.001,dt);
        if(turn.finished){
          heading=turn.heading;tractorX=turnOrigin;velocity=0;elapsed=0;resetIdle();
          if(heading===-1)phase='return';
          else {phase='park';parkDuration=frontier>startX()+1?random(.7,1.25):random(1.8,3);}
        }
      } else if (phase==='return'){
        // Same bounded deceleration math, but the 3D tractor now faces left
        // and rolls forward in its own heading on the entire return trip.
        const drive=advanceReverse(tractorX,velocity,reverseTarget,dt,mobile);
        tractorX=drive.x;velocity=drive.velocity;
        if(drive.done){phase='turn';elapsed=0;turnOrigin=tractorX;velocity=0;resetIdle();}
      } else idle(dt);
      const roof=currentRoof();
      fallenMass+=stepRoof(roofSnow,roof,dt,velocity,previousVelocity,Boolean(low),Math.random,(x,mass)=>{
        const cell=clamp(Math.round(x/step),0,snow.length-1);snow[cell]+=mass;
      });
      distance+=Math.abs(tractorX-before); // forward tread rotation in either physical heading
      for (let i = steam.length - 1; i >= 0; i--) {
        const p = steam[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.r += .65 * dt; p.ttl -= dt;
        if (p.ttl <= 0 || p.y < 0) steam.splice(i, 1);
      }
      for (let i = powder.length - 1; i >= 0; i--) {
        const p = powder[i];p.vy += 100 * dt;p.x += p.vx * dt;p.y += p.vy * dt;p.ttl -= dt;
        if(p.ttl <= 0 || p.y > ground) powder.splice(i,1);
      }
    }
    function simulateSpill(dt: number) {
      for (let i = spill.length - 1; i >= 0; i--) {
        const p = spill[i];
        // Powder drifts, denser clumps fall faster, crystals slowly tumble.
        p.vy += (36 + p.r * 8 - p.vy * .40) * dt;
        p.vx += (Math.sin(p.y * .018 + p.seed) * 8 - p.vx * .24) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.angle += p.spin * dt; p.ttl -= dt;
        const floorY = viewportH - p.floorInset;
        deepest = Math.max(deepest, Math.min(p.y, floorY));
        if (p.y >= floorY) {
          // Bottom of the viewport is the ground plane. Land, settle and melt
          // instead of disappearing as soon as the flake hits the screen edge.
          if (p.x >= -3 && p.x <= viewportW + 3) {
            if (landed.length >= spillCap) landed.shift();
            landed.push({x: clamp(p.x, 2, viewportW-2), inset: p.floorInset, r: p.r, age: 0,
              life: random(4.2, 6.5), alpha: p.alpha, vx: p.vx * .12, style: p.style});
            landedTotal++;
          }
          spill.splice(i, 1);
        } else if (p.ttl <= 0 || p.x < -40 || p.x > viewportW + 40) spill.splice(i, 1);
      }
      for (let i = landed.length - 1; i >= 0; i--) {
        const p = landed[i]; p.age += dt;
        p.x = clamp(p.x + p.vx * dt, 2, Math.max(2, viewportW - 2)); p.vx *= Math.exp(-dt * 9);
        if (p.age >= p.life) {landed.splice(i, 1); meltedTotal++;}
      }
    }
    function paintSpill() {
      const midnight=visible&&!reduce.matches&&festive.kind==='newyear';
      const celebrating=visible&&!reduce.matches&&isNewYearFrostActive()&&(festive.kind==='celebration'||midnight);
      if (!spill.length && !landed.length && !celebrating && !fxDirty) return;
      if (spill.length || landed.length || celebrating) ensureSpill();
      // The snow plume occupies only a small fraction of the viewport.
      // Clear its previous bounding rectangle rather than the entire canvas.
      if (previousBounds) {
        const [x,y,w,h] = previousBounds; fx!.clearRect(x,y,w,h);
      }
      let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
      const mark=(x:number,y:number,r:number)=>{
        left=Math.min(left,x-r);top=Math.min(top,y-r);right=Math.max(right,x+r);bottom=Math.max(bottom,y+r);
      };
      for (const p of landed) {
        const y = viewportH - p.inset;
        mark(p.x,y,p.r*3+2);
        const t = clamp((p.age - .38) / Math.max(.1, p.life - .38), 0, 1);
        const melt = t*t*(3-2*t), settle = 1 - Math.exp(-p.age * 12);
        const width = p.r * (1 + .27 * settle) * (1 - .78 * melt);
        const height = Math.max(.16, p.r * (.7 - .34 * settle) * (1 - .88 * melt));
        // A very faint wet sheen replaces the small settled snow clump as it melts.
        fx!.fillStyle = '#b8d2e9'; fx!.globalAlpha = p.alpha * .15 * Math.sin(Math.PI * t);
        fx!.beginPath(); fx!.ellipse(p.x, y+.15, p.r * (1.1 + .5*melt), .42, 0, 0, Math.PI*2); fx!.fill();
        fx!.globalAlpha = p.alpha * (1-melt); fx!.drawImage(snowSprites[p.style < 3 ? p.style : 1],
          p.x-width*1.65, y-height*1.65, width*3.3, height*3.3);
      }
      for (const p of spill) {
        const size = p.r * (p.style >= 3 ? 3.9 : 3.4);
        mark(p.x,p.y,size+2);
        fx!.save(); fx!.translate(p.x,p.y); fx!.rotate(p.angle);
        fx!.globalAlpha = p.alpha; fx!.drawImage(snowSprites[p.style],-size/2,-size/2,size,size); fx!.restore();
      }
      if(midnight)paintMidnightSpectacle(fx!,festive.progress,viewportW,viewportH,Boolean(low),festive.count,festive.direction,signature,mark);
      else if(celebrating)paintCelebrationFireworks(fx!,festive.progress,festive.direction,viewportW,viewportH,Boolean(low),festive.count,mark);
      fx!.globalAlpha = 1;
      previousBounds = Number.isFinite(left) ? [Math.floor(left),Math.floor(top),Math.ceil(right-left)+2,Math.ceil(bottom-top)+2] : null;
      fxDirty = spill.length > 0 || landed.length > 0 || celebrating;
      if (!fxDirty) overflow.style.visibility = 'hidden';
    }
    function shadow(x: number, width: number) {
      ctx!.fillStyle = 'rgba(3,9,15,.24)';ctx!.beginPath();ctx!.ellipse(x, ground, width / 2, .9, 0, 0, Math.PI * 2);ctx!.fill();
    }
    function festiveSpark(x: number, y: number, radius: number, opacity: number, color: string) {
      if (opacity <= 0 || x < 1 || x > laneW - 1 || y < 1) return;
      ctx!.globalAlpha = clamp(opacity, 0, 1);
      ctx!.fillStyle = color;
      ctx!.beginPath(); ctx!.moveTo(x,y-radius); ctx!.lineTo(x+radius*.25,y-radius*.25);
      ctx!.lineTo(x+radius,y); ctx!.lineTo(x+radius*.25,y+radius*.25); ctx!.lineTo(x,y+radius);
      ctx!.lineTo(x-radius*.25,y+radius*.25); ctx!.lineTo(x-radius,y); ctx!.lineTo(x-radius*.25,y-radius*.25);
      ctx!.closePath();ctx!.fill();ctx!.globalAlpha = 1;
    }
    function santaScene(x: number, bottom: number, height: number, frame: number, direction: 1 | -1) {
      if (!santa) return;
      const fw = santa.width / 3, fh = santa.height, width = height * fw / fh;
      ctx!.save();ctx!.translate(x,bottom);ctx!.scale(direction,1);
      ctx!.drawImage(santa, frame*fw,0,fw,fh,-width/2,-height,width,height);
      ctx!.restore();
    }
    function paintNewYear(mobile: boolean) {
      const p=festive.progress, phase=newYearPhase(p), center=laneW/2;
      const font=mobile?11:14, base=ground-3.3, letterW=font*.66;
      // Constrain typography and sparks to a slim lower-rim rail, even as the navbar morphs.
      ctx!.save();ctx!.beginPath();ctx!.rect(0,Math.max(0,ground-23),laneW,Math.min(ground,23)+1);ctx!.clip();
      ctx!.font=`700 ${font}px ui-monospace, SFMono-Regular, Consolas, monospace`;
      ctx!.textAlign='center';ctx!.textBaseline='alphabetic';ctx!.lineWidth=1.25;
      ctx!.strokeStyle='rgba(29,20,14,.8)';
      for(let i=0;i<4;i++) {
        const offset=(i-1.5)*letterW, scatter=phase.oldScatter;
        const x=center+offset*(1+scatter*.7), y=base+scatter*(6+(i%2)*2);
        ctx!.globalAlpha=phase.oldAlpha;ctx!.fillStyle='#fff1cf';
        const digit='2026'[i];ctx!.strokeText(digit,x,y);ctx!.fillText(digit,x,y);
        festiveSpark(center+offset*(1+phase.oldScatter*1.5),base-font*.65-phase.oldScatter*3,1.6,phase.sparkle*.75,glowColors[i%4]);
      }
      ctx!.globalAlpha=phase.newAlpha;ctx!.fillStyle='#ffe2a3';
      const y=base+phase.newRise*9;
      ctx!.strokeText('2027',center,y);ctx!.fillText('2027',center,y);ctx!.globalAlpha=1;
      // A short rocket launch followed by warm gold, rose and teal chrysanthemum bursts.
      // Use math-only particles, not accumulating objects or an extra animation loop.
      const positions=low?[.26,.74]:[.22,.73,.42];
      for(let j=0;j<positions.length;j++){
        const b=(p-(.46+j*.085))/.36;if(b<0||b>1)continue;
        const x=clamp(laneW*positions[j],12,laneW-12), y0=ground-(mobile?13:17);
        if(b<.20){
          const t=b/.20, yy=ground-1-(ground-1-y0)*t;
          festiveSpark(x,yy,1.25,Math.min(1,t*3),'#ffe9bc');
          ctx!.globalAlpha=t*.5;ctx!.strokeStyle='#ffe1a8';ctx!.lineWidth=.7;ctx!.beginPath();ctx!.moveTo(x,yy);ctx!.lineTo(x,Math.min(ground,yy+4));ctx!.stroke();ctx!.globalAlpha=1;
          continue;
        }
        const t=(b-.20)/.80, radius=(mobile?5.6:7.7)*(1-Math.exp(-t*6)), fade=(1-t)**1.25;
        const rays=low?6:10, color=['#ffe3a2','#ffb9b2','#a9eee0'][j];
        ctx!.lineWidth=.65;ctx!.strokeStyle=color;ctx!.globalAlpha=fade;
        for(let i=0;i<rays;i++){
          const a=i*Math.PI*2/rays+j*.41, dx=Math.cos(a)*radius, dy=Math.sin(a)*radius+t*t*3;
          ctx!.beginPath();ctx!.moveTo(x+dx*.5,y0+dy*.6);ctx!.lineTo(x+dx,y0+dy);ctx!.stroke();
          festiveSpark(x+dx,y0+dy,.9,fade*.9,color);ctx!.globalAlpha=fade;
        }
        ctx!.globalAlpha=1;
      }
      ctx!.restore();ctx!.globalAlpha=1;
    }
    function childScene(mobile: boolean) {
      const height=Math.min(ground*.90,mobile?30:43), width=children ? height*(children.width/CHILDREN_ATLAS_COLUMNS)/(children.height/CHILDREN_ATLAS_ROWS) : 0;
      return { x:clamp(laneW*(mobile?.49:.70),width*.5+1,laneW-width*.5-1), width, height, base:ground+.1 };
    }
    function miniPresent(x: number, y: number, size: number, color: string, alpha: number) {
      if(alpha<=0)return;
      ctx!.save();ctx!.translate(x,y);ctx!.globalAlpha=alpha;
      ctx!.fillStyle='rgba(30,15,13,.4)';ctx!.fillRect(-size*.5,-size*.59,size,size*.68);
      ctx!.fillStyle=color;ctx!.fillRect(-size*.47,-size*.62,size*.94,size*.68);
      ctx!.fillStyle='#fff0aa';ctx!.fillRect(-size*.09,-size*.62,size*.18,size*.68);
      ctx!.fillRect(-size*.52,-size*.66,size*1.04,size*.13);
      ctx!.fillStyle='#ffd27a';ctx!.fillRect(-size*.21,-size*.81,size*.18,size*.16);
      ctx!.fillRect(size*.03,-size*.81,size*.18,size*.16);ctx!.restore();
    }
    function paintSurprise(still: boolean, mobile: boolean, giftX: number, scene: ReturnType<typeof childScene>, visit: ReturnType<typeof santaGiftPhase> | undefined) {
      // Keep the magic in the lower rim, behind links; never add a new full-page effect.
      const height = Math.min(ground*.68, mobile ? 24 : 30);
      if (height < 8) return;
      if (still) { if(isChristmasSantaActive())santaScene(laneW*.36,ground,height,1,1); if(isNewYearFrostActive()){ctx!.save();ctx!.font='700 9px ui-monospace, monospace';ctx!.fillStyle='#ffe2a3';ctx!.textAlign='center';ctx!.fillText('2027',laneW*.52,ground-3);ctx!.restore();} return; }
      if (!festive.kind) return;
      const p = festive.progress, envelope = Math.sin(Math.PI*p), dir = festive.direction;
      if (festive.kind === 'newyear') { paintNewYear(mobile); return; }
      if (festive.kind === 'santa' && santa && isChristmasSantaActive()) {
        const spriteW = height * (santa.width / 3) / santa.height;
        if(!visit)return;
        const {x,stopped,dwell,departure}=visit;
        // Runners rest on the snow during the visit; the original sleigh never floats while handing over gifts.
        const bottom = ground - (stopped ? .2 : .9);
        const transfer = stopped && dwell < .67;
        const greetingClock=festive.age*(festive.direction===1?2.8:3.4)+festive.count*.73;
        const pulse=Math.sin(greetingClock*Math.PI)*.5+.5;
        const wave=transfer?0:pulse>.78?2:pulse>.32?1:0;
        santaScene(x,bottom,height,wave,dir);
        const n = low ? 4 : 7;
        if(!stopped)for(let i=0;i<n;i++) {
          const dx = spriteW*.53+i*3.2, a = Math.sin(festive.age*4-i*.8)*.28+.68;
          festiveSpark(x-dir*dx,ground-4-(i%3)*2,1.1+(i%2)*.45,envelope*a*(1-i/n),glowColors[i%4]);
        }
        // Two small wrapped presents travel from Santa's glove to the near/far child's hands.
        // Progress is pure clock math: no allocations, timers, particle queues or additional loops.
        const size=mobile?4.5:5.7;
        const fromX=x-dir*spriteW*.12, fromY=bottom-height*.57;
        const targetY=scene.base-scene.height*.31;
        for(let i=0;i<2;i++){
          const q=i===0?visit.first:visit.second;
          if(q<=0)continue;
          const side=(i===0?-dir:dir);
          const targetX=scene.x+side*scene.width*.30;
          const px=fromX+(targetX-fromX)*q, py=fromY+(targetY-fromY)*q-Math.sin(Math.PI*q)*(mobile?4.5:6);
          miniPresent(px,py,size,i===0?'#ce454a':'#4cae9f',visit.giftAlpha);
          if(q>=1&&stopped&&dwell>.66)festiveSpark(targetX,targetY-size*1.05,1.05,Math.sin(festive.age*9+i)*.28+.46,'#ffe6ae');
        }
      } else if(festive.kind === 'gift') {
        for(let i=0;i<(low?4:8);i++) {
          const angle=(i*2*Math.PI/8)+p*.9, radius=4+envelope*5;
          festiveSpark(giftX+Math.cos(angle)*radius,ground-giftH*.55+Math.sin(angle)*radius,1.15,envelope*.8,glowColors[i%4]);
        }
      } else if(festive.kind === 'starlight') {
        // A gentle constellation races along the snow rim and twinkles over the trees.
        const cx = dir===1 ? laneW*p : laneW*(1-p);
        for(let i=0;i<(low?5:10);i++) {
          const x=cx-dir*(i*5), alpha=envelope*(.55+.45*Math.sin(festive.age*6+i))*(1-i/12);
          festiveSpark(x,ground-4-(i%4)*2,1.4+(i%3)*.35,alpha,glowColors[i%4]);
        }
        for(const x of [13,laneW-13]) festiveSpark(x,ground-treeH,2.1,envelope*.9,'#ffe4a3');
      } else if(festive.kind === 'flurry') {
        // Snow already in flight gets a gentle sideways gust. Extra ice sparkle is bounded.
        for(let i=0;i<(low?4:9);i++) {
          const phase=(p*1.3+i*.119)%1, x=dir===1?laneW*phase:laneW*(1-phase);
          festiveSpark(x,ground-2-(i%4)*2,1.05,envelope*.55,'#e6f3ff');
        }
      }
      ctx!.globalAlpha = 1;
    }
    function paint(time: number) {
      if (!ready || !fullW || !h) return;
      ctx!.clearRect(0, 0, fullW, h);ctx!.save();ctx!.translate(inset,0);
      paintCelebrationLights(ctx!,laneW,ground,time,Boolean(low),reduce.matches,festive.kind==='celebration'?Math.sin(Math.PI*festive.progress):0);
      // Snow sits on the optical rim in shallow irregular drifts; clear areas
      // reveal the original glass instead of drawing a continuous white rail.
      ctx!.fillStyle = snowGradient;
      const depthAt = (i: number) => Math.max(0, visibleDepth(i) - .25) * Math.min(1, i / 3, (snow.length - 1 - i) / 3);
      let segmentStart = -1;
      for (let i = 0; i < snow.length; i++) {
        const depth = depthAt(i);
        if (depth > .08 && segmentStart < 0) {
          segmentStart = i;
          ctx!.beginPath(); ctx!.moveTo(Math.max(0, (i - 1) * step), ground);
          ctx!.quadraticCurveTo(i * step - step / 2, ground, i * step, ground - depth);
        } else if (depth > .08 && segmentStart >= 0) {
          const previous = depthAt(i - 1);
          ctx!.quadraticCurveTo((i - 1) * step, ground - previous, (i - .5) * step, ground - (previous + depth) / 2);
        }
        if (segmentStart >= 0 && (depth <= .08 || i === snow.length - 1)) {
          ctx!.quadraticCurveTo((i - .5) * step, ground - depthAt(Math.max(0, i - 1)), i * step, ground);
          ctx!.lineTo(Math.max(0, (segmentStart - 1) * step), ground);ctx!.closePath();ctx!.fill();segmentStart = -1;
        }
      }
      const mobile = fullW < 560, still = reduce.matches, sway = still ? 0 : Math.sin(time * .0015) * .016;
      const treeWidth = treeH * tree.width / tree.height, leftTree = 13, rightTree = laneW - 13;
      shadow(leftTree,treeWidth);shape(tree,leftTree,ground,treeWidth,treeH,sway);
      shadow(rightTree,treeWidth);shape(tree,rightTree,ground,treeWidth*.88,treeH*.88,-sway);
      if(!mobile) shape(tree, 32, ground, treeWidth*.66, treeH*.66, -sway);
      const giftX=laneW-24-(giftW+8)/2;
      shadow(giftX,giftW);
      const hoverLift=!still&&time<hoverUntil?Math.sin((hoverUntil-time)/450*Math.PI)*1.5:0;
      const lift=hoverLift+(!still&&festive.kind==='gift'?Math.sin(Math.PI*festive.progress)*2.8:0);
      shape(gifts,giftX,ground-lift,giftW,giftH);
      const scene=childScene(mobile);
      const santaH=Math.min(ground*.68,mobile?24:30);
      const visit=!still&&isChristmasSantaActive()&&festive.kind==='santa'&&santa&&children&&santaH>=8
        ? santaGiftPhase(festive.age,festive.progress,laneW,santaH*(santa.width/3)/santa.height,scene.x,scene.width,festive.direction) : undefined;
      // Both children work on the rear edge of the same snowy rim. The
      // plough passes in front, so neither a child nor the snowman is pushed.
      if(children){
        const width=children.width/CHILDREN_ATLAS_COLUMNS,height=children.height/CHILDREN_ATLAS_ROWS;
        const {height:sceneH,width:sceneW,x:sceneX,base}=scene;
        if(!still)advanceChildrenIdle(childrenIdle,childrenTime,Boolean(visit?.wave),Math.random,Boolean(playChildren));
        const n=childrenPose(childrenTime,still,childrenTime-childrenIdle.startedAt,childrenIdle.action);
        const play=childrenPlayPose(childrenTime-childrenIdle.startedAt,childrenIdle.action,still,Boolean(playChildren)&&childrenBuilt(childrenTime));
        childrenFrame=play===undefined?n:276+play;shadow(sceneX,sceneW*.85);
        if(play!==undefined&&playChildren){
          const pw=playChildren.width/CHILDREN_PLAY_COLUMNS,ph=playChildren.height/CHILDREN_PLAY_ROWS;
          ctx!.drawImage(playChildren,(play%CHILDREN_PLAY_COLUMNS)*pw,Math.floor(play/CHILDREN_PLAY_COLUMNS)*ph,pw,ph,sceneX-sceneW/2,base-sceneH,sceneW,sceneH);
        }else ctx!.drawImage(children,(n%CHILDREN_ATLAS_COLUMNS)*width,Math.floor(n/CHILDREN_ATLAS_COLUMNS)*height,width,height,
          sceneX-sceneW/2,base-sceneH,sceneW,sceneH);
      }
      if(prepCrew&&laneW>=235){
        // Independent group of three helpers, with real space between the
        // snowman crew and the preparation props. Keep the moving plough
        // in the foreground and never crowd a collapsed mobile capsule.
        const sw=prepCrew.width/PREP_COLUMNS,sh=prepCrew.height/PREP_ROWS;
        const ph=Math.min(ground*.82,mobile?25:39),pw=ph*sw/sh;
        const px=clamp(laneW*(mobile?.23:.30),pw/2+8,laneW-pw/2-8);
        prepFrame=prepCrewPose(prepState,prepTime,still);
        shadow(px,pw*.86);
        ctx!.drawImage(prepCrew,(prepFrame%PREP_COLUMNS)*sw,Math.floor(prepFrame/PREP_COLUMNS)*sh,sw,sh,px-pw/2,ground-ph+.1,pw,ph);
      }
      paintSurprise(still,mobile,giftX,scene,visit);
      const countdown=newYearCountdownText();
      if(countdown!==null){
        // Real IST countdown from Dec 31 00:00. An unobtrusive lower-rim
        // readout leaves preparation and navigation visible all day.
        ctx!.save();ctx!.fillStyle='#ffe5aa';ctx!.strokeStyle='#17141a';ctx!.lineWidth=1.7;
        const finalSeconds=countdown.length<=2;
        ctx!.font='700 '+(finalSeconds?(mobile?12:16):(mobile?9:11))+'px ui-monospace, monospace';
        ctx!.textAlign='center';
        const label=finalSeconds?countdown:(mobile?countdown:'T− '+countdown);
        ctx!.strokeText(label,laneW/2,ground-3);ctx!.fillText(label,laneW/2,ground-3);ctx!.restore();
      }
      const mechanism=phase==='dump'?dumpMotion():null,turn=phase==='turn'?turnMotion():null;
      const lip=mechanism&&dumpSprite?projectedAttachment('front',mechanism.frame)
        :(turn||heading===-1)&&turnSprite?projectedAttachment('front',turn?.frame??LEFT_FACING_FRAME,turnAtlas)
        :{x:tractorX+heading*tractorW*.46,y:ground};
      shadow(tractorX,tractorW*.85);
      const wheelPhase=Math.floor(distance/Math.max(.45,tractorW*.018));
      const frameIndex=((wheelPhase%tractor.length)+tractor.length)%tractor.length;
      // Entire chassis rotates in true rendered yaw; leftward travel uses four
      // original-model left-facing rolling frames, never a backward-facing drive.
      if(!(mechanism&&mechanism.frame>.01&&drawTractorAtlas(dumpSprite,dumpAtlas,mechanism.frame))&&
         !(turn&&drawTractorAtlas(turnSprite,turnAtlas,turn.frame))&&
         !(heading===-1&&drawTractorAtlas(turnSprite,turnAtlas,LEFT_FACING_FRAME+frameIndex))){
        if(heading===1)shape(tractor[frameIndex],tractorX,ground+.15,tractorW,tractorH);
        else{ctx!.save();ctx!.translate(tractorX,ground+.15);ctx!.scale(-1,1);ctx!.drawImage(tractor[frameIndex],-tractorW/2,-tractorH,tractorW,tractorH);ctx!.restore();}
      }
      // Draw the load ON the actual projected blade after the chassis, not
      // behind its body. It follows the lip and only shrinks as mass is poured.
      const yaw=mechanism?.yaw??Math.sin((turn?.frame??(heading===-1?LEFT_FACING_FRAME:0))/LEFT_FACING_FRAME*Math.PI);
      const loadShape=bucketLoadShape(heap,ploughCapacity(tractorW),lip,tractorX,ground,laneW,mobile,yaw);
      if(loadShape){
        const {x,y,height,width:w}=loadShape;
        ctx!.save();ctx!.fillStyle='#c4d6e5';ctx!.beginPath();ctx!.moveTo(x-w*.56,y);
        ctx!.quadraticCurveTo(x-w*.60,y-height*.52,x-w*.24,y-height*.68);
        ctx!.quadraticCurveTo(x-w*.03,y-height*1.25,x+w*.22,y-height*.83);
        ctx!.quadraticCurveTo(x+w*.55,y-height*.55,x+w*.58,y);ctx!.closePath();ctx!.fill();
        ctx!.fillStyle='#f4f9fc';ctx!.beginPath();ctx!.moveTo(x-w*.54,y-.65);
        ctx!.quadraticCurveTo(x-w*.52,y-height*.76,x-w*.24,y-height*.76);
        ctx!.quadraticCurveTo(x-w*.03,y-height*1.30,x+w*.21,y-height*.86);
        ctx!.quadraticCurveTo(x+w*.49,y-height*.65,x+w*.55,y-.65);ctx!.closePath();ctx!.fill();ctx!.restore();
      }
      const roof=currentRoof(),rw=roof.right-roof.left;
      const roofDepth=roofSnowDepth(roofSnow.mass,rw);
      if(roofDepth>.12){
        // The plate sits directly underneath the red hat: snow piles at both
        // shoulders and has shallow uneven lobes rather than a white rectangle.
        const a=roof.left,b=roof.right,y=roof.top,d=roofDepth;
        ctx!.save();ctx!.fillStyle='#c3d6e8';ctx!.beginPath();ctx!.moveTo(a,y+.35);
        ctx!.quadraticCurveTo(a+.8,y-d*.8,a+rw*.22,y-d*.83);
        ctx!.quadraticCurveTo(a+rw*.42,y-d*.16,a+rw*.55,y-d*.3);
        ctx!.quadraticCurveTo(a+rw*.75,y-d*1.06,b-.4,y-d*.57);
        ctx!.quadraticCurveTo(b+.2,y-d*.1,b,y+.45);ctx!.closePath();ctx!.fill();
        ctx!.fillStyle='#f7fbff';ctx!.beginPath();ctx!.moveTo(a+.2,y);
        ctx!.quadraticCurveTo(a+.7,y-d*.88,a+rw*.22,y-d*.92);
        ctx!.quadraticCurveTo(a+rw*.42,y-d*.24,a+rw*.55,y-d*.38);
        ctx!.quadraticCurveTo(a+rw*.74,y-d*1.15,b-.45,y-d*.68);
        ctx!.quadraticCurveTo(b,y-d*.26,b-.2,y);ctx!.closePath();ctx!.fill();ctx!.restore();
      }
      if(!still)for(const p of roofSnow.clumps){
        const size=p.r*2.25;ctx!.save();ctx!.translate(p.x,p.y);ctx!.rotate(p.angle);
        ctx!.drawImage(snowSprites[1],-size/2,-size/2,size,size);ctx!.restore();
      }
      if (!still && idleAction === 'lights' && (phase === 'park' || phase === 'watch')) {
        const blink = Math.max(0, Math.sin(idleTime * Math.PI * 2.1)) ** 2;
        const x = tractorX + tractorW * .24, y = ground - tractorH * .46;
        ctx!.fillStyle = 'rgba(255,225,154,.17)'; ctx!.globalAlpha = blink;
        ctx!.beginPath(); ctx!.ellipse(x, y, 3.2, 2.2, 0, 0, Math.PI * 2);ctx!.fill();
        ctx!.fillStyle = '#fff1b8';ctx!.globalAlpha = blink * .85;ctx!.beginPath();ctx!.arc(x,y,.9,0,Math.PI*2);ctx!.fill();
      }
      ctx!.fillStyle = '#dae7ee';
      for (const p of still ? [] : steam) {ctx!.globalAlpha = Math.min(.28, p.ttl * .25);ctx!.beginPath();ctx!.arc(p.x,p.y,p.r,0,Math.PI*2);ctx!.fill();}
      ctx!.fillStyle='#fffdf7';
      for(const p of flakes){
        const size=p.r*(p.style>=3?3.1:3.4);
        ctx!.globalAlpha=p.alpha*Math.min(1,Math.max(0,(p.y+3)/5));
        if(p.style>=3){
          ctx!.save();ctx!.translate(p.x,p.y);ctx!.rotate(p.angle);
          ctx!.drawImage(snowSprites[p.style],-size/2,-size/2,size,size);ctx!.restore();
        }else ctx!.drawImage(snowSprites[p.style],p.x-size/2,p.y-size/2,size,size);
      }
      for(const p of powder){ctx!.globalAlpha=Math.min(1,p.ttl*3);ctx!.beginPath();ctx!.arc(p.x,p.y,p.r,0,Math.PI*2);ctx!.fill();}
      ctx!.globalAlpha=1;ctx!.restore();
      if(time-lastStats>250||el.dataset.phase!==phase){
        lastStats=time;el.dataset.phase=phase;el.dataset.dropped=String(dropped);el.dataset.snow=String(Math.round(snow.reduce((a,b)=>a+b,0)));el.dataset.capacity=String(Math.round(ploughCapacity(tractorW)));el.dataset.fallenMass=String(Math.round(fallenMass));el.dataset.dumpedMass=String(Math.round(dumpedMass));el.dataset.dumpX=String(Math.round(lastDumpX));el.dataset.reverseTarget=String(Math.round(reverseTarget));el.dataset.frontier=String(Math.round(frontier));el.dataset.roofMass=String(roofSnow.mass.toFixed(2));el.dataset.roofClumps=String(roofSnow.clumps.length);el.dataset.roofShed=String(roofSnow.shed.toFixed(2));el.dataset.roofLanded=String(roofSnow.landed.toFixed(2));el.dataset.dumpAtlasReady=String(Boolean(dumpSprite));el.dataset.dumpStage=mechanism?.stage??'forward';el.dataset.dumpYaw=(mechanism?.yaw??0).toFixed(2);el.dataset.dumpTilt=(mechanism?.tip??0).toFixed(2);el.dataset.dumpReleased=(mechanism?.release??0).toFixed(2);el.dataset.tractorWidth=String(Math.round(tractorW));el.dataset.tractorHeading=String(heading);el.dataset.turnFrame=(turn?.frame??(heading===-1?LEFT_FACING_FRAME:0)).toFixed(2);el.dataset.turnAtlasReady=String(Boolean(turnSprite));el.dataset.bucketSnowVisible=String(Boolean(loadShape));
        el.dataset.speed=String(Math.round(velocity*10)/10);el.dataset.payload=String(Math.round(heap));el.dataset.lane=String(Math.round(laneW));el.dataset.spillDepth=String(Math.round(deepest));el.dataset.tractorX=String(Math.round(tractorX*10)/10);el.dataset.idle=idleAction;el.dataset.idleCount=String(idleCount);el.dataset.airborne=String(spill.length);el.dataset.landed=String(landed.length);el.dataset.landedTotal=String(landedTotal);el.dataset.melted=String(meltedTotal);el.dataset.childrenFrame=String(childrenFrame);el.dataset.childrenAction=childrenBuilt(childrenTime)?childrenIdle.action:"build";el.dataset.childrenPlayReady=String(Boolean(playChildren));el.dataset.prepCrewReady=String(Boolean(prepCrew));el.dataset.prepAction=prepState.playing?prepState.action:"rest";el.dataset.prepCount=String(prepState.count);el.dataset.prepFrame=String(prepFrame);el.dataset.navFlakes=String(flakes.length);el.dataset.rimLanded=String(rimLanded);el.dataset.surprise=festive.kind??'sleep';el.dataset.surpriseCount=String(festive.count);el.dataset.midnightShows=String(midnightCount);el.dataset.countdown=newYearCountdownText()??'none';el.dataset.celebrationAllowed=String(isNewYearFrostActive());el.dataset.santaReady=String(Boolean(santa&&isChristmasSantaActive()));el.dataset.santaVisit=visit?(visit.stopped?'giving':visit.dwell===1?'departing':'arriving'):'none';el.dataset.santaGifts=String(visit?Number(visit.first===1)+Number(visit.second===1):0);
      }
    }
    const tick=(now:number)=>{
      raf=0;if(disposed||!visible||reduce.matches)return;
      if(!last)last=now;const ms=now-last, interval=(low||now-lastScroll<160)?1000/30:1000/60;
      if(ms>=interval-1){
        last=now;const dt=Math.min(.1,ms/1000);syncLane();
        // Keep the tiny scene attached while scrolling, but yield physics to the main
        // cinematic scrub and other page animations during a fast scroll burst.
        if(now-lastScroll>120) simulate(dt);
        if(spillSizeDirty&&(spill.length||landed.length))ensureSpill();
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
      if(!show){cancelAnimationFrame(raf);raf=0;last=0;spill.length=0;landed.length=0;paintSpill();}
      else{measure();syncLane();paint(performance.now());if(!reduce.matches&&!raf)raf=requestAnimationFrame(tick);}
    }
    function preferences(){cancelAnimationFrame(raf);raf=0;last=0;if(visible){if(reduce.matches){surprises.reset();spill.length=0;landed.length=0;flakes.length=0;paintSpill();}syncLane();paint(performance.now());if(!reduce.matches)raf=requestAnimationFrame(tick);}}
    const onScroll=()=>{lastScroll=performance.now();if(reduce.matches&&visible){syncLane();paint(lastScroll);}};
    const bump=()=>{if(!reduce.matches)hoverUntil=performance.now()+450;};
    const onViewportResize=()=>{spillSizeDirty=true;};
    window.addEventListener('resize',onViewportResize,{passive:true});
    const resize=new ResizeObserver(measure);
    const mutation=new MutationObserver(()=>{updateVisibility();if(reduce.matches&&visible){syncLane();paint(performance.now());}});
    Promise.all([sprite('tractor-ground-0'),sprite('tractor-ground-1'),sprite('tractor-ground-2'),sprite('tractor-ground-3'),sprite('tree'),sprite('gifts')]).then(images=>{
      if(disposed)return;tractor=images.slice(0,4);tree=images[4];gifts=images[5];ready=true;
      resize.observe(el);mutation.observe(bar,{attributes:true,attributeFilter:['data-nav-hidden','data-frost-inset']});measure();updateVisibility();
    }).catch(()=>{if(!disposed)el.dataset.error='assets';});
    sprite('tractor-turn-atlas').then(img=>{if(!disposed){turnSprite=img;if(ready)paint(performance.now());}}).catch(()=>{});
    sprite('tractor-dump-atlas').then(img=>{if(!disposed){dumpSprite=img;if(ready)paint(performance.now());}}).catch(()=>{});
    if(isChristmasSantaActive())sprite('santa-sleigh').then(img=>{if(!disposed&&isChristmasSantaActive()){santa=img;if(ready){paint(performance.now());}}}).catch(()=>{});
    sprite('snowman-children-v4').then(img=>{if(!disposed){children=img;if(ready){paint(performance.now());}}}).catch(()=>{});
    if(!reduce.matches)sprite('snowman-children-play').then(img=>{if(!disposed)playChildren=img;}).catch(()=>{});
    sprite('winter-preparation-crew').then(img=>{if(!disposed){prepCrew=img;if(ready)paint(performance.now());}}).catch(()=>{});
    window.addEventListener('scroll',onScroll,{passive:true});document.addEventListener('visibilitychange',updateVisibility);reduce.addEventListener('change',preferences);
    giftButton?.addEventListener('pointerenter',bump);giftButton?.addEventListener('focus',bump);
    return()=>{disposed=true;cancelAnimationFrame(raf);resize.disconnect();mutation.disconnect();window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onViewportResize);document.removeEventListener('visibilitychange',updateVisibility);reduce.removeEventListener('change',preferences);giftButton?.removeEventListener('pointerenter',bump);giftButton?.removeEventListener('focus',bump);el.style.opacity='0';overflow.style.visibility='hidden';};
  },[enabled,season]);

  if(!enabled||!season)return null;
  return <>
    <div ref={host} className="winter-frost" data-active="false">
      <canvas ref={canvas} aria-hidden="true"/>
      <button ref={gift} className="winter-frost-gift" aria-label="Open Career Wrapped from the winter gifts" title="Open Career Wrapped ’26" type="button" tabIndex={-1} onClick={onLaunchWrapped}/>
    </div>
    {createPortal(<canvas ref={spillCanvas} className="winter-frost-spill" aria-hidden="true"/>,document.body)}
  </>;
}
