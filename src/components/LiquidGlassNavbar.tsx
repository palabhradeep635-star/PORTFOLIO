import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { WinterFrost } from './WinterFrost';

export interface LiquidGlassNavbarProps {
  onLaunchWrapped: () => void;
  seasonalReady?: boolean;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface CachedLayoutMetrics {
  vw: number;
  vh: number;
  fullWidth: number;
  compactWidth: number;
  pillHeight: number;
  deltaX: number;
  baseScaleX: number;
  topHeroY: number;
  topPillY: number;
  aboutTop: number;
  aboutBottom: number;
  projectsTop: number;
  projectsBottom: number;
  credentialsTop: number;
  contactTop: number;
}

/**
 * Exact closed-form analytical step for a critically damped spring:
 *   x'' + 2 * omega * x' + omega^2 * (x - target) = 0
 *
 * Frame-rate independent across 60Hz, 120Hz ProMotion, 144Hz, and 240Hz displays.
 * Never overshoots, never oscillates, and preserves exact momentum on mid-flight reversal.
 */
function stepCriticallyDampedSpring(
  pos: number,
  vel: number,
  target: number,
  omega: number,
  dt: number
): [number, number] {
  const delta = pos - target;
  const expTerm = Math.exp(-omega * dt);
  const temp = (vel + omega * delta) * dt;
  const nextPos = target + (delta + temp) * expTerm;
  const nextVel = (vel - omega * temp) * expTerm;
  return [nextPos, nextVel];
}

/**
 * Precomputes and caches a Kube.io-style SVG Snell's-law refraction displacement map
 * for the rounded capsule lens (https://kube.io/blog/liquid-glass-css-svg/).
 *
 * - Computed once per aspect bucket and cached in memory; NEVER regenerated on animation frames.
 * - Red channel encodes horizontal refraction normal displacement (centered at 128).
 * - Green channel encodes vertical refraction normal displacement (centered at 128).
 */
const refractionMapCache = new Map<string, string>();

function getOrBuildCapsuleRefractionMap(width: number, height: number): string {
  const w = Math.max(240, Math.min(860, Math.round(width / 10) * 10));
  const h = Math.max(40, Math.min(72, Math.round(height)));
  const key = `kube_v5_${w}x${h}`;

  const existing = refractionMapCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(w, h);
  const data = img.data;

  const radius = h * 0.5;
  const spineHalfLen = Math.max(0, w * 0.5 - radius);
  // Kube.io convex capsule profile:
  // - Central lens core provides subtle convex background magnification
  // - Outer curved bezel (outer 48% of radius) produces strong Snell's-law edge refraction
  const bezelFraction = 0.48;
  const nAir = 1.0;
  const nGlass = 1.56;

  for (let y = 0; y < h; y++) {
    const py = y + 0.5 - h * 0.5;
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w * 0.5;

      const clampedX = Math.max(-spineHalfLen, Math.min(spineHalfLen, px));
      const qx = px - clampedX;
      const qy = py;

      const dist = Math.hypot(qx, qy);
      const rho = dist / Math.max(1e-4, radius);
      const idx = (y * w + x) * 4;

      if (rho >= 1.0) {
        data[idx] = 128;
        data[idx + 1] = 128;
        data[idx + 2] = 128;
        data[idx + 3] = 255;
        continue;
      }

      const nx = dist > 1e-4 ? qx / dist : 0;
      const ny = dist > 1e-4 ? qy / dist : -1;

      const bezelStart = 1.0 - bezelFraction;
      let slope = 0;

      if (rho > bezelStart) {
        // Steep quarter-circle/squircle glass bezel at the curved edges
        const u = Math.min(0.995, Math.max(0, (rho - bezelStart) / bezelFraction));
        const uPow = Math.pow(u, 1.28);
        slope = 0.24 + (uPow / Math.sqrt(Math.max(0.015, 1.0 - u * u))) * 2.05;
      } else {
        // Gentle convex magnification across the clear center of the capsule
        const coreRatio = rho / Math.max(1e-4, bezelStart);
        slope = coreRatio * 0.24;
      }

      const theta1 = Math.atan(slope);
      const sinTheta1 = Math.sin(theta1);
      const sinTheta2 = (nAir / nGlass) * sinTheta1;
      const theta2 = Math.asin(Math.max(-0.99, Math.min(0.99, sinTheta2)));
      const deflection = Math.tan(theta1 - theta2);

      const outerFeather = rho > 0.965 ? Math.max(0, (1.0 - rho) / 0.035) : 1.0;

      // Also include a gentle horizontal magnification term along the capsule spine
      const axialRatio = px / Math.max(1, w * 0.5);
      const axialMag = -axialRatio * 0.14 * (1.0 - rho * 0.5) * outerFeather;

      const dispX = Math.max(
        -1,
        Math.min(1, (-nx * deflection * 1.95 + axialMag) * outerFeather)
      );
      const dispY = Math.max(-1, Math.min(1, -ny * deflection * 1.95 * outerFeather));

      data[idx] = Math.round(128 + dispX * 127);
      data[idx + 1] = Math.round(128 + dispY * 127);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL('image/png');
  refractionMapCache.set(key, url);
  return url;
}

interface RGBStop {
  pos: number;
  r: number;
  g: number;
  b: number;
}

const THIN_FILM_LUT_SIZE = 2048;
let cachedThinFilmLUT: {
  r: Uint8Array;
  g: Uint8Array;
  b: Uint8Array;
} | null = null;

function getWrappedThinFilmLUT() {
  if (cachedThinFilmLUT) return cachedThinFilmLUT;

  // Unified Multi-Order Birefringent Thin-Film Interference Spectrum (Zero cross-palette muddying; 100% pure poppy bands)
  const stops: RGBStop[] = [
    { pos: 0.00, r: 9, g: 8, b: 14 },        // Deep Obsidian Black Trough
    { pos: 0.11, r: 16, g: 13, b: 28 },      // Obsidian Bevel
    { pos: 0.20, r: 94, g: 52, b: 255 },     // Poppy Electric Royal Violet / Indigo
    { pos: 0.27, r: 92, g: 182, b: 255 },    // Electric Periwinkle Sky Blue
    { pos: 0.32, r: 224, g: 250, b: 255 },   // Luminous Icy Cyan-White Ring
    { pos: 0.39, r: 126, g: 192, b: 22 },    // Poppy Acid Chartreuse Green
    { pos: 0.46, r: 42, g: 224, b: 82 },     // Vivid Emerald-Lime Band
    { pos: 0.53, r: 218, g: 252, b: 234 },   // Crisp Icy Celadon Mint
    { pos: 0.58, r: 248, g: 255, b: 248 },   // Luminous Mint-White Ring
    { pos: 0.66, r: 255, g: 188, b: 58 },    // Poppy Warm Amber Peach-Gold Core
    { pos: 0.74, r: 255, g: 212, b: 92 },    // Bright Golden-Amber Crest
    { pos: 0.80, r: 230, g: 252, b: 238 },   // Inner Mint-Ice Ring
    { pos: 0.86, r: 34, g: 236, b: 88 },     // Inner Vivid Neon Emerald Ring (Image 1)
    { pos: 0.92, r: 224, g: 56, b: 54 },     // Inner Poppy Crimson-Terracotta Ring (Image 1)
    { pos: 0.97, r: 88, g: 164, b: 255 },    // Inner Electric Azure Ring
    { pos: 1.00, r: 244, g: 252, b: 255 }    // Pure Diamond Ice Nucleus
  ];

  const rArr = new Uint8Array(THIN_FILM_LUT_SIZE);
  const gArr = new Uint8Array(THIN_FILM_LUT_SIZE);
  const bArr = new Uint8Array(THIN_FILM_LUT_SIZE);

  for (let i = 0; i < THIN_FILM_LUT_SIZE; i++) {
    const t = i / (THIN_FILM_LUT_SIZE - 1);
    let s0 = stops[0];
    let s1 = stops[stops.length - 1];
    for (let j = 0; j < stops.length - 1; j++) {
      if (t >= stops[j].pos && t <= stops[j + 1].pos) {
        s0 = stops[j];
        s1 = stops[j + 1];
        break;
      }
    }
    const span = Math.max(0.0001, s1.pos - s0.pos);
    const local = Math.max(0, Math.min(1, (t - s0.pos) / span));
    const u = local * local * (3 - 2 * local);
    rArr[i] = Math.round(s0.r + (s1.r - s0.r) * u);
    gArr[i] = Math.round(s0.g + (s1.g - s0.g) * u);
    bArr[i] = Math.round(s0.b + (s1.b - s0.b) * u);
  }

  cachedThinFilmLUT = { r: rArr, g: gArr, b: bArr };
  return cachedThinFilmLUT;
}

export const LiquidGlassNavbar: React.FC<LiquidGlassNavbarProps> = ({
  onLaunchWrapped,
  mobileMenuOpen,
  setMobileMenuOpen,
  seasonalReady = false
}) => {
  const dockRef = useRef<HTMLDivElement | null>(null);
  const topbarRef = useRef<HTMLDivElement | null>(null);
  const glassShellRef = useRef<HTMLDivElement | null>(null);
  const heroRuleRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLAnchorElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);
  const svgDefsRef = useRef<SVGSVGElement | null>(null);
  const filterRef = useRef<SVGFilterElement | null>(null);
  const feImageRefrRef = useRef<SVGFEImageElement | null>(null);
  const wrappedFluidCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrappedFluidPointerRef = useRef({
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5,
    active: 0,
    smoothActive: 0
  });

  const [refractionUrl, setRefractionUrl] = useState<string>(() =>
    typeof document !== 'undefined' ? getOrBuildCapsuleRefractionMap(810, 48) : ''
  );

  useEffect(() => {
    let rafId = 0;
    let isLoopRunning = false;
    let lastTime = performance.now();

    const getTargetMorph = (scrollY: number): number => {
      const raw = Math.max(0, Math.min(1, scrollY / 138));
      return raw * raw * (3 - 2 * raw);
    };

    const metrics: CachedLayoutMetrics = {
      vw: window.innerWidth || 1280,
      vh: window.innerHeight || 800,
      fullWidth: 1240,
      compactWidth: 810,
      pillHeight: 48,
      deltaX: 193,
      baseScaleX: 1.53,
      topHeroY: 24,
      topPillY: 14,
      aboutTop: 800,
      aboutBottom: 1800,
      projectsTop: 2800,
      projectsBottom: 4200,
      credentialsTop: 4200,
      contactTop: 6500
    };

    // Smoothly hide the navbar once scrolling reaches the "Let’s talk." (#contact) section
    const getTargetHide = (scrollY: number): number => {
      const hideStart = metrics.contactTop - 130;
      const hideSpan = 140;
      const raw = Math.max(0, Math.min(1, (scrollY - hideStart) / hideSpan));
      return raw * raw * (3 - 2 * raw);
    };

    let morphPos = getTargetMorph(window.scrollY);
    let morphVel = 0;

    let hidePos = 0;
    let hideVel = 0;
    let lastPointerBlocked = false;
    let lastNavHidden = false;

    let tonePos = 0;
    let toneVel = 0;
    let lastAppliedTone = -1;

    // Subtle directional specular pointer tracking (desktop fine pointer only)
    let specTargetX = 50;
    let specPosX = 50;
    let specVelX = 0;
    let lastAppliedSpecX = -1;

    const measureAndCacheLayout = () => {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;

      // Match CSS --page-gutter: clamp(16px, 4vw, 64px) on small mobile, clamp(24px, 4vw, 64px) on >=480px
      const minGutter = vw < 480 ? 16 : 24;
      const gutter = Math.max(minGutter, Math.min(64, vw * 0.04));
      const fullWidth = Math.min(1320, vw - gutter * 2);

      let compactWidth: number;
      let pillPadX: number;
      let pillHeight: number;
      let topHeroY: number;
      let topPillY: number;

      if (vw < 480) {
        // Small phones (320px - 479px)
        pillPadX = 12;
        pillHeight = 44;
        topHeroY = 16;
        topPillY = 10;
        compactWidth = Math.max(260, fullWidth - 8);
      } else if (vw < 768) {
        // Large phones / phablets (480px - 767px)
        pillPadX = 16;
        pillHeight = 46;
        topHeroY = 20;
        topPillY = 12;
        const wmW = wordmarkRef.current?.offsetWidth || 132;
        const actW = actionsRef.current?.offsetWidth || 195;
        const needed = wmW + actW + pillPadX * 2 + 36;
        compactWidth = Math.min(fullWidth - 12, Math.max(320, needed));
      } else if (vw < 1080) {
        // Tablets & compact laptops (768px - 1079px)
        pillPadX = 18;
        pillHeight = 46;
        topHeroY = 22;
        topPillY = 12;
        const wmW = wordmarkRef.current?.offsetWidth || 128;
        const navW = navRef.current?.offsetWidth || 310;
        const actW = actionsRef.current?.offsetWidth || 170;
        const groupGap = Math.max(16, Math.min(26, (vw - 768) * 0.04 + 16));
        const needed = wmW + navW + actW + pillPadX * 2 + groupGap * 2;
        // Guarantee at least 36px of horizontal contraction on tablets so the morph is always visible & never overlaps
        compactWidth = Math.min(fullWidth - 24, Math.max(580, needed));
      } else {
        // Standard desktop & ultrawide (1080px+)
        pillPadX = 22;
        pillHeight = 48;
        topHeroY = 24;
        topPillY = 14;
        const wmW = wordmarkRef.current?.offsetWidth || 138;
        const navW = navRef.current?.offsetWidth || 376;
        const actW = actionsRef.current?.offsetWidth || 192;
        const groupGap = 30;
        const needed = wmW + navW + actW + pillPadX * 2 + groupGap * 2;
        compactWidth = Math.min(fullWidth - 40, Math.max(680, needed));
      }

      // Compute exact inward translation deltaX for wordmark and right actions
      // Never allow deltaX to push wordmark and actions closer than the natural content width
      const rawDeltaX = Math.max(0, (fullWidth - compactWidth) * 0.5 + pillPadX);
      const baseScaleX = fullWidth / Math.max(1, compactWidth);

      metrics.vw = vw;
      metrics.vh = vh;
      metrics.fullWidth = fullWidth;
      metrics.compactWidth = compactWidth;
      metrics.pillHeight = pillHeight;
      metrics.deltaX = rawDeltaX;
      metrics.baseScaleX = baseScaleX;
      metrics.topHeroY = topHeroY;
      metrics.topPillY = topPillY;

      const wStr = compactWidth.toFixed(1);
      const hStr = `${pillHeight}`;

      if (topbarRef.current) {
        topbarRef.current.style.width = `${fullWidth.toFixed(1)}px`;
        topbarRef.current.style.height = `${pillHeight}px`;
      }
      if (glassShellRef.current) {
        glassShellRef.current.style.width = `${wStr}px`;
        glassShellRef.current.style.height = `${pillHeight}px`;
      }
      if (svgDefsRef.current) {
        svgDefsRef.current.setAttribute('width', wStr);
        svgDefsRef.current.setAttribute('height', hStr);
        svgDefsRef.current.setAttribute('viewBox', `0 0 ${wStr} ${hStr}`);
      }
      if (filterRef.current) {
        filterRef.current.setAttribute('width', wStr);
        filterRef.current.setAttribute('height', hStr);
      }
      if (feImageRefrRef.current) {
        feImageRefrRef.current.setAttribute('width', wStr);
        feImageRefrRef.current.setAttribute('height', hStr);
      }
      const nextMapUrl = getOrBuildCapsuleRefractionMap(compactWidth, pillHeight);
      if (nextMapUrl) {
        setRefractionUrl((prev) => (prev === nextMapUrl ? prev : nextMapUrl));
      }

      // Cache document-space vertical offsets of sections
      const scrollY = window.scrollY;
      const aboutEl = document.getElementById('about');
      if (aboutEl) {
        const r = aboutEl.getBoundingClientRect();
        metrics.aboutTop = scrollY + r.top;
        metrics.aboutBottom = scrollY + r.bottom;
      }

      const projectsEl = document.getElementById('projects');
      if (projectsEl) {
        const r = projectsEl.getBoundingClientRect();
        metrics.projectsTop = scrollY + r.top;
        metrics.projectsBottom = scrollY + r.bottom;
      }

      const credEl = document.querySelector('.credentials-chapter');
      if (credEl) {
        const r = credEl.getBoundingClientRect();
        metrics.credentialsTop = scrollY + r.top;
      }

      const contactEl = document.getElementById('contact');
      if (contactEl) {
        const r = contactEl.getBoundingClientRect();
        metrics.contactTop = scrollY + r.top;
      }
    };

    // Pure O(1) numeric check with zero DOM queries during scroll frames
    const evaluateSectionToneFast = (scrollY: number): number => {
      const probeDocY = scrollY + 38;

      if (probeDocY >= metrics.aboutTop - 18 && probeDocY <= metrics.aboutBottom + 6) {
        return 1; // Light archival paper (#about)
      }

      if (
        probeDocY >= metrics.projectsTop - 18 &&
        probeDocY <= Math.min(metrics.projectsBottom, metrics.credentialsTop - 12)
      ) {
        return 1; // Light archival paper (#projects)
      }

      if (scrollY > metrics.vh * 0.5 && probeDocY < metrics.aboutTop) {
        return 1;
      }

      return 0; // Dark surface
    };

    const applyFrameTransforms = (m: number, tone: number, hide: number, specX: number) => {
      const dock = dockRef.current;
      const glassShell = glassShellRef.current;
      const heroRule = heroRuleRef.current;
      const wordmark = wordmarkRef.current;
      const actions = actionsRef.current;
      const topbar = topbarRef.current;

      // 1. Floating dock Y translation (Hero top -> floating pill -> glides up at Let's talk)
      if (dock) {
        const y = metrics.topHeroY + (metrics.topPillY - metrics.topHeroY) * m - 32 * hide;
        dock.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        dock.style.opacity = Math.max(0, 1 - hide).toFixed(4);
      }

      if (topbar) {
        // Frost uses the same spring geometry as the glass shell, without reading layout
        // or reallocating a canvas during the morph.
        const inset = Math.round(((metrics.fullWidth - metrics.compactWidth) * .5 + 25) * m);
        if (topbar.dataset.frostInset !== String(inset)) topbar.dataset.frostInset = String(inset);
        const shouldBlockPointer = hide > 0.55;
        if (shouldBlockPointer !== lastPointerBlocked) {
          lastPointerBlocked = shouldBlockPointer;
          topbar.style.pointerEvents = shouldBlockPointer ? 'none' : 'auto';
        }
        const isNavHidden = hide > 0.85;
        if (isNavHidden !== lastNavHidden) {
          lastNavHidden = isNavHidden;
          topbar.dataset.navHidden = isNavHidden ? 'true' : 'false';
        }
      }

      // 2. Liquid Glass pill shell: pure GPU scale3d + opacity (zero width/height layout reflow!)
      if (glassShell) {
        const scaleX = metrics.baseScaleX + (1 - metrics.baseScaleX) * m;
        const scaleY = 0.94 + 0.06 * m;
        glassShell.style.transform = `translate3d(-50%, -50%, 0) scale3d(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}, 1)`;
        glassShell.style.opacity = m.toFixed(4);
      }

      // 3. Hero full-width bottom rule: pure GPU scale3d + opacity fade-out
      if (heroRule) {
        const ruleOpacity = Math.max(0, 1 - m * 2.1);
        const ruleScale = 1 - m * 0.16;
        heroRule.style.opacity = ruleOpacity.toFixed(4);
        heroRule.style.transform = `scale3d(${ruleScale.toFixed(4)}, 1, 1)`;
      }

      // 4. Wordmark & Right Actions: pure GPU translate3d inward into the pill (zero text scaling/blur!)
      const shiftX = metrics.deltaX * m;
      if (wordmark) {
        wordmark.style.transform = `translate3d(${shiftX.toFixed(2)}px, 0, 0)`;
      }
      if (actions) {
        actions.style.transform = `translate3d(${(-shiftX).toFixed(2)}px, 0, 0)`;
      }

      // 5. Directional specular highlight angle & position (updated only when moving)
      if (topbar && Math.abs(specX - lastAppliedSpecX) > 0.15) {
        lastAppliedSpecX = specX;
        const angle = 118 + (specX - 50) * 0.45;
        topbar.style.setProperty('--specular-x', `${specX.toFixed(1)}%`);
        topbar.style.setProperty('--specular-angle', `${angle.toFixed(1)}deg`);
      }

      // 6. Adaptive text contrast CSS variables (updated only when tone actually changes)
      if (topbar && Math.abs(tone - lastAppliedTone) > 0.002) {
        lastAppliedTone = tone;
        const inkR = Math.round(249 + (23 - 249) * tone);
        const inkG = Math.round(245 + (21 - 245) * tone);
        const inkB = Math.round(237 + (17 - 237) * tone);
        topbar.style.setProperty('--nav-ink-rgb', `${inkR}, ${inkG}, ${inkB}`);

        const wrapR = Math.round(255 + (196 - 255) * tone);
        const wrapG = Math.round(200 + (60 - 200) * tone);
        const wrapB = Math.round(171 + (22 - 171) * tone);
        topbar.style.setProperty('--nav-wrapped-rgb', `${wrapR}, ${wrapG}, ${wrapB}`);

        const arrowR = Math.round(255 + (214 - 255) * tone);
        const arrowG = Math.round(140 + (68 - 140) * tone);
        const arrowB = Math.round(82 + (24 - 82) * tone);
        topbar.style.setProperty('--nav-wrapped-arrow-rgb', `${arrowR}, ${arrowG}, ${arrowB}`);

        topbar.style.setProperty('--glass-tone', tone.toFixed(3));
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const scrollY = window.scrollY;
      const morphTarget = getTargetMorph(scrollY);
      const toneTarget = evaluateSectionToneFast(scrollY);
      const hideTarget = getTargetHide(scrollY);

      // Analytical critically-damped spring integration (exact at 60fps, 120fps, 144fps, 240fps)
      [morphPos, morphVel] = stepCriticallyDampedSpring(morphPos, morphVel, morphTarget, 17.5, dt);
      morphPos = Math.max(0, Math.min(1, morphPos));

      [tonePos, toneVel] = stepCriticallyDampedSpring(tonePos, toneVel, toneTarget, 15.0, dt);
      tonePos = Math.max(0, Math.min(1, tonePos));

      [hidePos, hideVel] = stepCriticallyDampedSpring(hidePos, hideVel, hideTarget, 16.5, dt);
      hidePos = Math.max(0, Math.min(1, hidePos));

      [specPosX, specVelX] = stepCriticallyDampedSpring(specPosX, specVelX, specTargetX, 14.0, dt);

      applyFrameTransforms(morphPos, tonePos, hidePos, specPosX);

      const morphSettled =
        Math.abs(morphTarget - morphPos) < 0.0003 && Math.abs(morphVel) < 0.0015;
      const toneSettled =
        Math.abs(toneTarget - tonePos) < 0.0006 && Math.abs(toneVel) < 0.0015;
      const hideSettled =
        Math.abs(hideTarget - hidePos) < 0.0004 && Math.abs(hideVel) < 0.0015;
      const specSettled =
        Math.abs(specTargetX - specPosX) < 0.08 && Math.abs(specVelX) < 0.1;

      if (morphSettled && toneSettled && hideSettled && specSettled) {
        morphPos = morphTarget;
        morphVel = 0;
        tonePos = toneTarget;
        toneVel = 0;
        hidePos = hideTarget;
        hideVel = 0;
        specPosX = specTargetX;
        specVelX = 0;
        applyFrameTransforms(morphPos, tonePos, hidePos, specPosX);
        isLoopRunning = false;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const wakeSpringLoop = () => {
      if (!isLoopRunning) {
        isLoopRunning = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.clientY > 110 || metrics.vw < 768) return;
      const normalized = Math.max(10, Math.min(90, (e.clientX / Math.max(1, metrics.vw)) * 100));
      if (Math.abs(normalized - specTargetX) > 0.5) {
        specTargetX = normalized;
        wakeSpringLoop();
      }
    };

    let resizeTimer = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measureAndCacheLayout();
        wakeSpringLoop();
      }, 50);
    };

    measureAndCacheLayout();
    tonePos = evaluateSectionToneFast(window.scrollY);
    hidePos = getTargetHide(window.scrollY);
    applyFrameTransforms(morphPos, tonePos, hidePos, specPosX);

    let bodyRo: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      bodyRo = new ResizeObserver(() => {
        handleResize();
      });
      bodyRo.observe(document.body);
    }

    const settleTimer = window.setTimeout(measureAndCacheLayout, 700);

    window.addEventListener('scroll', wakeSpringLoop, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(settleTimer);
      if (bodyRo) bodyRo.disconnect();
      window.removeEventListener('scroll', wakeSpringLoop);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  // Real-time Birefringent Thin-Film Fluid Simulation for the WRAPPED ’26 Capsule
  useEffect(() => {
    const canvas = wrappedFluidCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const constrained = (memory !== undefined && memory <= 4) || (navigator.hardwareConcurrency || 8) <= 4;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const quality = constrained ? .5 : touch ? .75 : 1;
    canvas.width = Math.max(2, Math.round(156 * quality));
    canvas.height = Math.max(2, Math.round(44 * quality));
    const W = canvas.width;
    const H = canvas.height;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let lastPaint = -Infinity;
    const imgData = ctx.createImageData(W, H);
    const data = imgData.data;
    const lut = getWrappedThinFilmLUT();
    const { r: lutR, g: lutG, b: lutB } = lut;

    // Precompute normalized coordinates & deterministic fine film-grain jitter per pixel
    const normX = new Float32Array(W);
    const normY = new Float32Array(H);
    const grain = new Int8Array(W * H);
    for (let x = 0; x < W; x++) {
      normX[x] = x / (W - 1);
    }
    for (let y = 0; y < H; y++) {
      normY[y] = y / (H - 1);
      for (let x = 0; x < W; x++) {
        const seed = ((x * 374761393 + y * 668265263) ^ 0x5bf03635) >>> 0;
        grain[y * W + x] = ((seed & 7) - 3);
      }
    }

    let fluidRaf = 0, fluidTimer = 0;
    const warpColumnsX = new Float32Array(W), warpColumnsY = new Float32Array(W);
    let lastFrameNow = performance.now();
    // Monotonically integrated fluid phase time (never jumps or rewinds on hover enter/leave!)
    let fluidPhase = 2.4;
    let lastPageScroll = -Infinity;
    const onPageScroll = () => { lastPageScroll = performance.now(); };

    const scheduleFluid = () => { fluidRaf = requestAnimationFrame(renderFluidFrame); };
    const renderFluidFrame = (now: number) => {
      fluidRaf = 0;
      // No per-refresh callbacks while hidden or actively scrolling.
      if (document.hidden) return;
      if (topbarRef.current?.dataset.navHidden === 'true' || now-lastPageScroll <= 160) {
        fluidTimer = window.setTimeout(scheduleFluid, 180);
        return;
      }
      const frameInterval = 1000 / (constrained ? 12 : touch ? 20 : wrappedFluidPointerRef.current.active ? 60 : 30);
      if (now - lastPaint < frameInterval - 1) {
        fluidRaf = requestAnimationFrame(renderFluidFrame);
        return;
      }
      lastPaint = now;
      const dt = Math.min(0.1, Math.max(0.001, (now - lastFrameNow) * 0.001));
      lastFrameNow = now;

      const topbar = topbarRef.current;
      const isNavHidden = topbar?.dataset.navHidden === 'true';
      // Keep the last premium glass frame while the visitor is scrolling.
      // The CPU pixel shader must not contend with the film or page motion.
      if (!isNavHidden && !document.hidden && now-lastPageScroll>160) {
        const ptr = wrappedFluidPointerRef.current;
        // Exponentially smooth hover activation & pointer position (critically damped feel)
        const activeAlpha = 1 - Math.exp(-dt * 9.5);
        const posAlpha = 1 - Math.exp(-dt * 14.0);
        ptr.smoothActive += (ptr.active - ptr.smoothActive) * activeAlpha;
        ptr.x += (ptr.targetX - ptr.x) * posAlpha;
        ptr.y += (ptr.targetY - ptr.y) * posAlpha;

        // Smoothly accelerate phase velocity while hovered without jumping or rewinding
        fluidPhase += dt * (1.05 + ptr.smoothActive * 0.95);
        const t = fluidPhase;

        // 4 organic coalescing fluid lobes (Lissajous trajectories across the capsule)
        const bx0 = 0.48 + 0.36 * Math.sin(t * 0.95);
        const by0 = 0.50 + 0.30 * Math.cos(t * 1.22);

        const bx1 = 0.52 - 0.39 * Math.cos(t * 0.82 + 1.2);
        const by1 = 0.48 + 0.34 * Math.sin(t * 1.38 + 0.7);

        const bx2 = 0.50 + 0.42 * Math.sin(t * 1.18 + 2.5);
        const by2 = 0.52 - 0.32 * Math.sin(t * 0.91 + 1.9);

        const bx3 = 0.49 + 0.35 * Math.cos(t * 1.54 + 4.0);
        const by3 = 0.50 + 0.28 * Math.sin(t * 1.66 + 2.3);

        // Wave-interference source point (creates the nested curved contours seen in Image 2 & Image 3)
        const wxSrc = 0.50 + 0.22 * Math.sin(t * 0.68);
        const wySrc = 0.12 + 0.16 * Math.cos(t * 0.84);

        const hoverAmt = ptr.smoothActive;
        const ptrX = ptr.x;
        const ptrY = ptr.y;

        const lutMax = THIN_FILM_LUT_SIZE - 1;
        let pIdx = 0;
        let gIdx = 0;

        // These column terms do not depend on Y; compute once per frame.
        for (let x = 0; x < W; x++) {
          warpColumnsX[x] = .07 * Math.cos(normX[x] * 3.9 - t * 1.45);
          warpColumnsY[x] = .16 * Math.cos(normX[x] * 4.3 - t * 1.7);
        }
        for (let y = 0; y < H; y++) {
          const ny = normY[y];
          const sinY1 = 0.13 * Math.sin(ny * 4.6 + t * 1.9);
          const sinY2 = 0.09 * Math.sin(ny * 5.2 + t * 1.35);

          for (let x = 0; x < W; x++) {
            const nx = normX[x];

            // Smooth cursor vortex displacement on hover
            let cursorShiftX = 0;
            let cursorShiftY = 0;
            let cursorWake = 0;
            if (hoverAmt > 0.003) {
              const cdx = (nx - ptrX) * 1.95;
              const cdy = (ny - ptrY) * 1.15;
              const cDistSq = cdx * cdx + cdy * cdy;
              const falloff = Math.exp(-cDistSq * 3.8);
              // Gentle tangential swirl + radiating interference ripple around cursor
              cursorShiftX = -cdy * falloff * 0.22 * hoverAmt;
              cursorShiftY = cdx * falloff * 0.22 * hoverAmt;
              const cDist = Math.sqrt(cDistSq);
              cursorWake =
                hoverAmt *
                falloff *
                (0.22 + 0.12 * Math.sin(cDist * 14.0 - t * 4.8));
            }

            // 2D Domain Warping: bends metaballs into sweeping S-curve liquid tongues (Images 1 & 3)
            const warpX =
              nx +
              cursorShiftX +
              sinY1 +
              warpColumnsX[x];
            const warpY =
              ny +
              cursorShiftY +
              warpColumnsY[x] +
              sinY2;

            // Evaluate coalescing Gaussian fluid metaballs
            const dx0 = (warpX - bx0) * 1.72;
            const dy0 = (warpY - by0) * 1.12;
            const m0 = 0.52 * Math.exp(-(dx0 * dx0 + dy0 * dy0) * 3.0);

            const dx1 = (warpX - bx1) * 1.82;
            const dy1 = (warpY - by1) * 1.16;
            const m1 = 0.48 * Math.exp(-(dx1 * dx1 + dy1 * dy1) * 3.2);

            const dx2 = (warpX - bx2) * 1.62;
            const dy2 = (warpY - by2) * 1.22;
            const m2 = 0.44 * Math.exp(-(dx2 * dx2 + dy2 * dy2) * 2.85);

            const dx3 = (warpX - bx3) * 2.05;
            const dy3 = (warpY - by3) * 1.28;
            const m3 = 0.38 * Math.exp(-(dx3 * dx3 + dy3 * dy3) * 3.7);

            // Travelling concentric wave-interference ripples (Image 2 wave pattern)
            const wdx = (warpX - wxSrc) * 1.42;
            const wdy = (warpY - wySrc) * 0.90;
            const wDist = Math.sqrt(wdx * wdx + wdy * wdy);
            const waveRipple =
              0.21 *
              (0.5 + 0.5 * Math.sin(wDist * 13.0 - t * 3.4)) *
              Math.exp(-wDist * 1.05);

            // Total thin-film optical path thickness field in [0, 1]
            let field = m0 + m1 + m2 + m3 + waveRipple + cursorWake - 0.13;
            if (field < 0) field = 0;
            else if (field > 1) field = 1;

            const lutIdx = (field * lutMax) | 0;
            const j = grain[gIdx++];

            let r = lutR[lutIdx] + j;
            let g = lutG[lutIdx] + j;
            let b = lutB[lutIdx] + j;

            if (r < 0) r = 0;
            else if (r > 255) r = 255;
            if (g < 0) g = 0;
            else if (g > 255) g = 255;
            if (b < 0) b = 0;
            else if (b > 255) b = 255;

            data[pIdx] = r;
            data[pIdx + 1] = g;
            data[pIdx + 2] = b;
            data[pIdx + 3] = 255;
            pIdx += 4;
          }
        }

        ctx.putImageData(imgData, 0, 0);
      }

      if (!motion.matches) scheduleFluid();
    };

    const restartFluid = () => {
      cancelAnimationFrame(fluidRaf); window.clearTimeout(fluidTimer);
      fluidRaf = 0; lastFrameNow = performance.now(); lastPaint = -Infinity;
      if (!document.hidden) scheduleFluid();
    };
    window.addEventListener('scroll', onPageScroll, {passive:true});
    document.addEventListener('visibilitychange', restartFluid);
    motion.addEventListener('change', restartFluid);
    restartFluid();
    return () => {
      window.removeEventListener('scroll', onPageScroll);
      document.removeEventListener('visibilitychange', restartFluid);
      motion.removeEventListener('change', restartFluid);
      window.clearTimeout(fluidTimer); cancelAnimationFrame(fluidRaf);
    };
  }, []);

  return (
    <>
      {/* Fixed Viewport Dock — Driven Exclusively by GPU Composite Transforms (translate3d / scale3d / opacity) */}
      <div ref={dockRef} className="topbar-liquid-dock">
        <div ref={topbarRef} className="topbar liquid-glass-topbar">
          {/* GPU-Composited Liquid Glass Capsule Shell (constant layout width/height, animated via scale3d & opacity) */}
          <div ref={glassShellRef} className="liquid-glass-pill-shell" aria-hidden="true">
            {/* Precomputed Static SVG Optical Refraction & Wavelength Chromatic Aberration Filter (Kube.io Liquid Glass) */}
            <svg
              ref={svgDefsRef}
              className="liquid-glass-svg-defs"
              width="810"
              height="48"
              viewBox="0 0 810 48"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <filter
                  ref={filterRef}
                  id="kube-liquid-glass-navbar-filter"
                  x="0"
                  y="0"
                  width="810"
                  height="48"
                  filterUnits="userSpaceOnUse"
                  primitiveUnits="userSpaceOnUse"
                  colorInterpolationFilters="sRGB"
                >
                  {refractionUrl && (
                    <>
                      <feImage
                        ref={feImageRefrRef}
                        href={refractionUrl}
                        xlinkHref={refractionUrl}
                        x="0"
                        y="0"
                        width="810"
                        height="48"
                        preserveAspectRatio="none"
                        result="refractionMap"
                      />
                      {/* Controlled pre-refraction optical blur (softens competing background text while preserving edge contrast for visible refraction & dispersion) */}
                      <feGaussianBlur in="SourceGraphic" stdDeviation="2.35" result="controlledBlur" />

                      {/* Wavelength-dependent chromatic aberration (Cauchy dispersion: Red, Green, Blue refract at slightly different angles) */}
                      <feDisplacementMap
                        in="controlledBlur"
                        in2="refractionMap"
                        scale="42"
                        xChannelSelector="R"
                        yChannelSelector="G"
                        result="dispR"
                      />
                      <feColorMatrix
                        in="dispR"
                        type="matrix"
                        values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                        result="chR"
                      />

                      <feDisplacementMap
                        in="controlledBlur"
                        in2="refractionMap"
                        scale="34"
                        xChannelSelector="R"
                        yChannelSelector="G"
                        result="dispG"
                      />
                      <feColorMatrix
                        in="dispG"
                        type="matrix"
                        values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                        result="chG"
                      />

                      <feDisplacementMap
                        in="controlledBlur"
                        in2="refractionMap"
                        scale="26"
                        xChannelSelector="R"
                        yChannelSelector="G"
                        result="dispB"
                      />
                      <feColorMatrix
                        in="dispB"
                        type="matrix"
                        values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                        result="chB"
                      />

                      <feBlend in="chR" in2="chG" mode="screen" result="rg" />
                      <feBlend in="rg" in2="chB" mode="screen" result="dispersedGlass" />
                      <feColorMatrix
                        in="dispersedGlass"
                        type="saturate"
                        values="1.18"
                        result="refractedBackground"
                      />
                    </>
                  )}
                </filter>
              </defs>
            </svg>

            <div className="liquid-glass-backdrop-layer" />
            <div className="liquid-glass-specular-layer" />
            <div className="liquid-glass-curved-rim" />
          </div>

          {/* Full-width Hero bottom rule (animated via scale3d & opacity) */}
          <div ref={heroRuleRef} className="topbar-hero-rule" aria-hidden="true" />
          <WinterFrost enabled={seasonalReady && !mobileMenuOpen} onLaunchWrapped={onLaunchWrapped} />

          <a
            ref={wordmarkRef}
            href="#top"
            className="wordmark"
            aria-label="Abhradeep Pal Home"
          >
            <span className="wordmark-ap-badge">
              <picture className="inline-flex shrink-0">
                <source srcSet="/APPLOGOV4-96.webp" type="image/webp" />
                <img
                  src="/APPLOGOV4.png"
                  alt="AP"
                  width={22}
                  height={22}
                  decoding="async"
                  className="wordmark-ap-img"
                />
              </picture>
            </span>
            <span>
              abhradeep<span className="text-[#ff4f2e]">.</span>
            </span>
          </a>

          <nav
            ref={navRef}
            className="topnav hidden md:flex"
            aria-label="Primary navigation"
          >
            {[
              { label: 'About', href: '#about' },
              { label: 'Journey', href: '#education' },
              { label: 'Work', href: '#projects' },
              { label: 'Credentials', href: '#certifications' },
              { label: 'Telemetry', href: '#dsa' }
            ].map((item) => (
              <a key={item.href} href={item.href} className="whitespace-nowrap shrink-0">
                <span className="roll">
                  <span>{item.label}</span>
                  <span aria-hidden="true">{item.label}</span>
                </span>
              </a>
            ))}
          </nav>

          <div ref={actionsRef} className="hero-nav-actions">
            <button
              type="button"
              onClick={onLaunchWrapped}
              onPointerMove={(e) => {
                const btn = e.currentTarget;
                const r = btn.getBoundingClientRect();
                const mx = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
                const my = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
                wrappedFluidPointerRef.current.targetX = mx;
                wrappedFluidPointerRef.current.targetY = my;
                wrappedFluidPointerRef.current.active = 1;
              }}
              onPointerLeave={() => {
                wrappedFluidPointerRef.current.active = 0;
              }}
              className="hero-wrapped-link whitespace-nowrap shrink-0"
              aria-label="Open Career Wrapped ’26"
            >
              {/* Moving Birefringent Thin-Film Fluid Canvas (Images 1, 2 & 3 Multi-Band Interference Contours) */}
              <span className="wrapped-btn-aura" aria-hidden="true">
                <canvas
                  ref={wrappedFluidCanvasRef}
                  width={156}
                  height={44}
                  className="wrapped-btn-fluid-canvas"
                />
                <span className="wrapped-btn-aura__grain" />
                <span className="wrapped-btn-aura__rim" />
              </span>

              {/* Foreground WRAPPED ’26 Lockup with Chromatic Interference Contour Fringe */}
              <span className="wrapped-btn-lockup">
                <span className="wrapped-btn-wordmark" data-text="WRAPPED ’26">
                  <span className="wrapped-btn-wordmark__label">WRAPPED</span>
                  <span className="wrapped-btn-wordmark__year">’26</span>
                </span>
              </span>
            </button>

            <span className="hero-nav-divider hidden sm:inline-block" aria-hidden="true" />

            <a
              href="#contact"
              className="hero-contact-link hidden sm:inline-flex whitespace-nowrap shrink-0"
            >
              <span className="roll">
                <span>Contact</span>
                <span aria-hidden="true">Contact</span>
              </span>
              <ArrowUpRight size={13} />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="topbar-mobile-toggle md:hidden w-9 h-9 rounded-full flex items-center justify-center bg-transparent cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* GPU-Composited 120fps Mobile Navigation Drawer */}
        <div
          className={`topbar-mobile-drawer md:hidden ${mobileMenuOpen ? 'is-open' : ''}`}
          aria-hidden={!mobileMenuOpen}
        >
          <div className="grid grid-cols-2 gap-2 font-medium text-sm">
            {[
              { label: 'About', href: '#about' },
              { label: 'Journey', href: '#education' },
              { label: 'Selected Work', href: '#projects' },
              { label: 'Credentials', href: '#certifications' },
              { label: 'Telemetry', href: '#dsa' },
              { label: 'Contact', href: '#contact' }
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl border border-[#f6f1e7]/15 hover:border-[#ff4f2e] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
