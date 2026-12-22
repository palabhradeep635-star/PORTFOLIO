import React, { useEffect, useRef, useState } from 'react';
import { isWrappedCampaignBannerActive, WRAPPED_2026_CONFIG } from '../features/wrapped/2026/wrapped.config';
import './winter-frost.css';

const prefix = '/frost/';
type Particle = { x: number; y: number; vx: number; vy: number; r: number; ttl: number };
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const sprite = (name: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.decoding = 'async';
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = prefix + name + '.webp';
});

/** Seasonal, purely decorative miniature shelf. No WebGL, layout changes or global cursor. */
export function WinterFrost({ enabled, onLaunchWrapped }: { enabled: boolean; onLaunchWrapped: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gift = useRef<HTMLButtonElement>(null);
  const [season, setSeason] = useState(() => isWrappedCampaignBannerActive());
  useEffect(() => {
    if (!season) return;
    const ms = Date.parse(WRAPPED_2026_CONFIG.endTimestampISO) - Date.now() + 1;
    const timer = window.setTimeout(() => setSeason(isWrappedCampaignBannerActive()), Math.min(Math.max(ms, 0), 2_147_000_000));
    return () => clearTimeout(timer);
  }, [season]);

  useEffect(() => {
    if (!enabled || !season || !host.current || !canvas.current) return;
    const el = host.current, surface = canvas.current, giftButton = gift.current;
    const ctx = surface.getContext('2d', { alpha: true });
    if (!ctx) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = matchMedia('(pointer: coarse)');
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const low = coarse.matches || nav.connection?.saveData || (nav.deviceMemory ?? 4) <= 4 || document.documentElement.dataset.perfTier === 'low';
    let disposed = false, ready = false, visible = false, raf = 0, last = 0;
    let w = 0, h = 0, pad = 0, ground = 0, step = 6, snow = new Float32Array(0);
    let tractor: HTMLImageElement[] = [], tree: HTMLImageElement, gifts: HTMLImageElement;
    let tractorX = 0, tractorW = 0, tractorH = 0, treeH = 0, giftW = 0, giftH = 0;
    let dir = 1, velocity = 0, phase: 'park' | 'clear' | 'dump' = 'park';
    let elapsed = 0, driveDistance = 0, heap = 0, dropped = 0, flakeTime = 0, puffTime = 0;
    let snowGradient: CanvasGradient;
    const particles: Particle[] = [], flakes: Particle[] = [];
    const particleCap = low ? 36 : 80, flakeCap = low ? 12 : 30;
    let hoverUntil = 0, lastStats = -Infinity;

    function shape(image: HTMLImageElement, x: number, y: number, width: number, height: number, angle = 0, flip = false) {
      ctx!.save();
      ctx!.translate(x, y);
      ctx!.rotate(angle);
      if (flip) ctx!.scale(-1, 1);
      ctx!.drawImage(image, -width / 2, -height, width, height);
      ctx!.restore();
    }
    function measure() {
      if (disposed || !ready) return;
      const nextW = Math.round(el.clientWidth), nextH = Math.round(el.clientHeight);
      if (!nextW || !nextH) return;
      const nextPad = window.innerWidth < 768 ? 12 : 24;
      if (w === nextW - nextPad * 2 && h === nextH) return;
      const oldW = w, oldSnow = snow;
      pad = nextPad; w = nextW - pad * 2; h = nextH;
      const mobile = w < 560, ratio = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);
      surface.width = Math.round(nextW * ratio); surface.height = Math.round(h * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, pad * ratio, 0);
      ctx!.imageSmoothingEnabled = true; ctx!.imageSmoothingQuality = 'high';
      ground = mobile ? 56 : 77;
      tractorW = mobile ? 62 : 88; tractorH = tractorW * tractor[0].height / tractor[0].width;
      treeH = mobile ? 49 : 67;
      giftW = mobile ? 40 : 56; giftH = giftW * gifts.height / gifts.width;
      const count = Math.ceil(w / 6) + 1; step = w / (count - 1);
      snow = new Float32Array(count);
      for (let i = 0; i < count; i++) snow[i] = oldSnow.length ? oldSnow[Math.round(i / (count - 1) * (oldSnow.length - 1))] : 4.1 + 1.5 * Math.sin(i * .64) + .8 * Math.cos(i * 1.7);
      tractorX = oldW ? clamp(tractorX / oldW * w, -tractorW, w + tractorW) : (mobile ? 85 : 175);
      particles.length = 0; flakes.length = 0;
      snowGradient = ctx!.createLinearGradient(0, ground - 15, 0, ground + 3);
      snowGradient.addColorStop(0, '#fffdf5'); snowGradient.addColorStop(.55, '#e0e9ed'); snowGradient.addColorStop(1, '#91a6b9');
      if (giftButton) {
        giftButton.style.width = giftW + 'px'; giftButton.style.height = giftH + 6 + 'px';
        giftButton.style.right = (pad + (mobile ? 24 : 44)) + 'px'; giftButton.style.top = ground - giftH - 4 + 'px';
      }
      paint(0);
    }
    function emit(x: number, y: number, direction: number, amount: number, falling: boolean) {
      const count = Math.min(Math.ceil(amount), particleCap - particles.length);
      for (let i = 0; i < count; i++) particles.push({
        x: x + (Math.random() - .5) * 5, y: y - Math.random() * 4,
        vx: direction * (falling ? 3 + Math.random() * 14 : 8 + Math.random() * 22),
        vy: falling ? -3 - Math.random() * 14 : -12 - Math.random() * 17,
        r: falling ? 1.2 + Math.random() * 3 : .8 + Math.random() * 1.5,
        ttl: falling ? 1.05 : .42 + Math.random() * .25
      });
      if (falling) dropped += count;
    }
    function simulate(dt: number) {
      elapsed += dt;
      const mobile = w < 560, maxDepth = mobile ? 10 : 13;
      for (let i = 0; i < snow.length; i++) snow[i] = Math.min(maxDepth, snow[i] + dt * (.44 + .15 * Math.sin(i * .43)));
      flakeTime += dt;
      if (flakeTime > (low ? .24 : .13) && flakes.length < flakeCap) {
        flakeTime = 0; flakes.push({ x: Math.random() * w, y: -3, vx: -3 + Math.random() * 9, vy: 18 + Math.random() * 18, r: .7 + Math.random() * 1.3, ttl: 10 });
      }
      for (let i = flakes.length - 1; i >= 0; i--) {
        const p = flakes[i]; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y >= ground - 3 || p.x < -3 || p.x > w + 3) { 
          if(p.y >= ground - 3) {const cell = clamp(Math.round(p.x / step), 0, snow.length - 1);snow[cell] = Math.min(maxDepth, snow[cell] + p.r * .35);}
          flakes.splice(i, 1);
        }
      }
      if (phase === 'park' && elapsed > 2.1) { phase = 'clear'; elapsed = 0; }
      const targetV = phase === 'clear' ? dir * (mobile ? 64 : 118) : 0;
      velocity += (targetV - velocity) * (1 - Math.exp(-dt * 6));
      const before = tractorX; tractorX += velocity * dt; driveDistance += Math.abs(tractorX - before);
      if (phase === 'clear') {
        const oldBlade = before + dir * tractorW * .46, blade = tractorX + dir * tractorW * .46;
        const lo = Math.max(0, Math.floor(Math.min(oldBlade, blade) / step));
        const hi = Math.min(snow.length - 1, Math.ceil(Math.max(oldBlade, blade) / step));
        for (let i = lo; i <= hi; i++) { const collected = Math.max(0, snow[i] - .32); heap += collected * step; snow[i] -= collected; }
        // A small rolling ridge in front of the blade; sweep loose powder aside.
        puffTime += dt;
        if (heap > 30 && puffTime > .12) { emit(blade, ground - 3, dir, 2, false); puffTime = 0; }
        if (dir > 0 ? blade >= w - 1 : blade <= 1) {
          phase = 'dump'; elapsed = 0;
          tractorX = dir > 0 ? w - tractorW * .46 : tractorW * .46;
          velocity = 0;
        }
      } else if (phase === 'dump') {
        // Conserved collected snow exits at the physical edge and accelerates down.
        const released = Math.min(heap, dt * Math.max(180, heap * 4));
        heap -= released;
        if (released > 1) emit(dir > 0 ? w - 3 : 3, ground - 8, dir, released / 11, true);
        if (elapsed > .9 && heap < 15) { heap = 0; dir *= -1; phase = 'park'; elapsed = 0; }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; p.vy += 235 * dt; p.vx *= Math.exp(-dt * .85);
        p.x += p.vx * dt; p.y += p.vy * dt; p.ttl -= dt;
        if (p.y > h + 4 || p.ttl <= 0 || p.x < -pad - 4 || p.x > w + pad + 4) particles.splice(i, 1);
      }
    }
    function shadow(x: number, width: number) {
      ctx!.fillStyle = '#080e17'; ctx!.globalAlpha = .32;
      ctx!.beginPath(); ctx!.ellipse(x, ground + 1, width / 2, 3, 0, 0, Math.PI * 2); ctx!.fill(); ctx!.globalAlpha = 1;
    }
    function paint(time: number) {
      if (!ready || !w || !h) return;
      ctx!.clearRect(-pad, 0, w + 2 * pad, h);
      const mobile = w < 560, still = reduce.matches;
      // Fine irregular snow shelf immediately beneath the navbar's existing divider.
      ctx!.fillStyle = snowGradient; ctx!.beginPath(); ctx!.moveTo(0, ground + 2);
      ctx!.lineTo(0, ground - snow[0]);
      for (let i = 1; i < snow.length; i++) {
        const prevX = (i - 1) * step, x = i * step;
        ctx!.quadraticCurveTo(prevX, ground - snow[i - 1], (prevX + x) / 2, ground - (snow[i - 1] + snow[i]) / 2);
      }
      ctx!.lineTo(w, ground - snow[snow.length - 1]); ctx!.lineTo(w, ground + 2); ctx!.closePath(); ctx!.fill();
      const sway = still ? 0 : Math.sin(time * .0016) * .021;
      const treeWidth = treeH * tree.width / tree.height;
      const leftTree = mobile ? 24 : 41, rightTree = w - (mobile ? 22 : 35);
      shadow(leftTree, treeWidth); shadow(rightTree, treeWidth);
      shape(tree, leftTree, ground, treeWidth, treeH, sway);
      shape(tree, rightTree, ground, treeWidth * .86, treeH * .86, -sway);
      if (!mobile) {
        shape(tree, 83, ground, treeWidth * .71, treeH * .71, -sway * .7);
        shape(tree, w - 84, ground, treeWidth * .69, treeH * .69, sway * .7);
      }
      const giftX = w - (mobile ? 24 : 44) - giftW / 2;
      shadow(giftX, giftW);
      const giftLift = !still && time < hoverUntil ? Math.sin((hoverUntil - time) / 450 * Math.PI) * 4 : 0;
      shape(gifts, giftX, ground - giftLift, giftW, giftH);
      if (!mobile) shape(gifts, 117, ground, giftW * .67, giftH * .67);
      // Snow mound follows the plough, rather than vanishing behind the vehicle.
      const front = tractorX + dir * tractorW * .47;
      if (heap > 2) {
        const height = Math.min(mobile ? 13 : 18, 2 + Math.sqrt(heap) * .48);
        const length = Math.min(mobile ? 25 : 42, 6 + Math.sqrt(heap) * 1.1);
        ctx!.fillStyle = snowGradient; ctx!.beginPath(); ctx!.moveTo(front - dir * 4, ground);
        ctx!.quadraticCurveTo(front + dir * length * .16, ground - height * 1.6, front + dir * length * .53, ground - height * .7);
        ctx!.quadraticCurveTo(front + dir * length * .82, ground - height * .42, front + dir * length, ground);
        ctx!.closePath(); ctx!.fill();
      }
      shadow(tractorX, tractorW * .9);
      const moving = Math.abs(velocity) > 5;
      const bob = !still && moving ? Math.sin(driveDistance * .23) * .60 : 0;
      const frameIndex = moving ? Math.floor(driveDistance / 3) % tractor.length : 0;
      shape(tractor[frameIndex], tractorX, ground + bob, tractorW, tractorH, moving ? Math.sin(driveDistance * .12) * .009 : 0, dir < 0);
      ctx!.fillStyle = '#fffdf7';
      for (const p of flakes) {ctx!.globalAlpha = .68;ctx!.beginPath();ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);ctx!.fill();}
      for (const p of particles) {ctx!.globalAlpha = Math.min(1, p.ttl * 3);ctx!.beginPath();ctx!.ellipse(p.x, p.y, p.r, p.r * .75, 0, 0, Math.PI * 2);ctx!.fill();}
      ctx!.globalAlpha = 1;
      if (time - lastStats > 250 || el.dataset.phase !== phase) {
        lastStats = time; el.dataset.phase = phase; el.dataset.dropped = String(dropped);
        el.dataset.snow = String(Math.round(snow.reduce((a, b) => a + b, 0)));
      }
    }
    const tick = (now: number) => {
      raf = 0;
      if (disposed || !visible || reduce.matches) return;
      if (!last) last = now;
      const ms = now - last;
      const interval = low ? 1000 / 30 : 1000 / 60;
      if (ms >= interval - 1) { last = now; simulate(Math.min(.12, ms / 1000)); paint(now); }
      raf = requestAnimationFrame(tick);
    };
    function updateVisibility() {
      if (disposed || !ready) return;
      // Once the navbar begins morphing into its content dock, leave it uncluttered.
      const show = window.scrollY < 56 && !document.hidden;
      if (show === visible) return;
      visible = show; el.dataset.active = String(show);
      if (giftButton) giftButton.tabIndex = show ? 0 : -1;
      el.style.opacity = show ? '1' : '0';
      if (giftButton) giftButton.style.pointerEvents = show ? 'auto' : 'none';
      if (!show) { cancelAnimationFrame(raf); raf = 0; last = 0; }
      else { measure(); paint(performance.now()); if (!reduce.matches && !raf) raf = requestAnimationFrame(tick); }
    }
    function preferences() {
      cancelAnimationFrame(raf); raf = 0; last = 0;
      if (visible) {paint(performance.now()); if (!reduce.matches) raf = requestAnimationFrame(tick);}
    }
    const bump = () => { if (!reduce.matches) hoverUntil = performance.now() + 450; };
    const resize = new ResizeObserver(measure);
    Promise.all([sprite('tractor-0'), sprite('tractor-1'), sprite('tractor-2'), sprite('tractor-3'), sprite('tree'), sprite('gifts')]).then(images => {
      if (disposed) return;
      tractor = images.slice(0, 4); tree = images[4]; gifts = images[5]; ready = true;
      resize.observe(el); measure(); updateVisibility();
    }).catch(() => { if (!disposed) el.dataset.error = 'assets'; });
    window.addEventListener('scroll', updateVisibility, { passive: true });
    document.addEventListener('visibilitychange', updateVisibility);
    reduce.addEventListener('change', preferences);
    giftButton?.addEventListener('pointerenter', bump);
    giftButton?.addEventListener('focus', bump);
    return () => {
      disposed = true; cancelAnimationFrame(raf); resize.disconnect();
      window.removeEventListener('scroll', updateVisibility);
      document.removeEventListener('visibilitychange', updateVisibility);
      reduce.removeEventListener('change', preferences);
      giftButton?.removeEventListener('pointerenter', bump); giftButton?.removeEventListener('focus', bump);
      el.style.opacity = '0';
    };
  }, [enabled, season]);

  if (!enabled || !season) return null;
  return <div ref={host} className="winter-frost" data-active="false">
    <canvas ref={canvas} aria-hidden="true" />
    <button ref={gift} className="winter-frost-gift" aria-label="Open Career Wrapped from the Christmas gifts" title="Open Career Wrapped ’26" type="button" tabIndex={-1} onClick={onLaunchWrapped} />
  </div>;
}
