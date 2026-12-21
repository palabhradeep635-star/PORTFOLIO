import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { computeLinkedAccordionPoses } from '../utils/accordionKinematics';

export interface OutroMessageItem {
  id: number;
  text: string;
  leadText?: string;
  italicAccent?: string;
  attribution?: string;
  variant: 'editorial' | 'karan-aujla' | 'finale';
}

export const OUTRO_MESSAGES: OutroMessageItem[] = [
  {
    id: 1,
    text: 'The next chapter is already in motion.',
    leadText: 'The next chapter is already in ',
    italicAccent: 'motion.',
    variant: 'editorial'
  },
  {
    id: 2,
    text: '“If you are dreaming, make sure you dream big.”',
    attribution: '— Karan Aujla',
    variant: 'karan-aujla'
  },
  {
    id: 3,
    text: 'Curiosity is where it all begins.',
    leadText: 'Curiosity is where it all ',
    italicAccent: 'begins.',
    variant: 'editorial'
  },
  {
    id: 4,
    text: 'Built with purpose. Driven by curiosity.',
    leadText: 'Built with purpose. Driven by ',
    italicAccent: 'curiosity.',
    variant: 'editorial'
  },
  {
    id: 5,
    text: 'Learning never reaches a final version.',
    leadText: 'Learning never reaches a ',
    italicAccent: 'final version.',
    variant: 'editorial'
  },
  {
    id: 6,
    text: 'Dream beyond limitations.',
    leadText: 'Dream beyond ',
    italicAccent: 'limitations.',
    variant: 'editorial'
  },
  {
    id: 7,
    text: 'Still learning. Still building.',
    leadText: 'Still learning. Still ',
    italicAccent: 'building.',
    variant: 'editorial'
  },
  {
    id: 8,
    text: 'The future is a work in progress.',
    leadText: 'The future is a work in ',
    italicAccent: 'progress.',
    variant: 'editorial'
  },
  {
    id: 9,
    text: 'This is only the beginning.',
    leadText: 'This is only the ',
    italicAccent: 'beginning.',
    variant: 'editorial'
  },
  {
    id: 10,
    text: 'TO BE CONTINUED.',
    variant: 'finale'
  }
];

interface RubikBlockSpec {
  id: string;
  chars: string;
  hasWordGapBefore?: boolean;
}

const RUBIK_NAME_BLOCKS: RubikBlockSpec[] = [
  { id: 'block-0', chars: 'ABH' },
  { id: 'block-1', chars: 'RAD' },
  { id: 'block-2', chars: 'EEP' },
  { id: 'block-3', chars: 'PAL', hasWordGapBefore: true }
];

const RUBIK_CELLS = Array.from({ length: 9 }, (_, idx) => {
  const row = Math.floor(idx / 3);
  const col = idx % 3;
  return {
    idx,
    row,
    col,
    bgX: col * 50,
    bgY: row * 50
  };
});

type FoldMode = 'horizontal-accordion' | 'vertical-cube' | 'alternating-axis';

interface FoldChoreographyVariant {
  mode: FoldMode;
  /** Which blocks also execute a crisp 90° vertical cube roll (strictly ±90° X-axis) */
  verticalRollBlocks: boolean[];
  /** Direction of 90° X-axis vertical roll per block */
  blockRotationsX: [number, number, number, number];
  /** Subtle perspective camera movement during 3D folding */
  stagePitchX: number;
  stageYawY: number;
  /** AP 3x3 cube lock slice style */
  apSliceMode: 'mid-row' | 'mid-col' | 'counter-rows';
  /** Vertical plane tilt direction for continuous AP logo -> next quote unfold */
  logoFoldDirX: -1 | 1;
  /** Direction of clean horizontal swipe (-1 = left, +1 = right) */
  swipeDir: -1 | 1;
}

const FOLD_VARIANTS: FoldChoreographyVariant[] = [
  {
    mode: 'horizontal-accordion',
    verticalRollBlocks: [false, false, false, false],
    blockRotationsX: [-90, -90, -90, -90],
    stagePitchX: 5,
    stageYawY: -9,
    apSliceMode: 'mid-row',
    logoFoldDirX: -1,
    swipeDir: -1
  },
  {
    mode: 'vertical-cube',
    verticalRollBlocks: [true, true, true, true],
    blockRotationsX: [-90, -90, -90, -90],
    stagePitchX: 8,
    stageYawY: -7,
    apSliceMode: 'mid-col',
    logoFoldDirX: 1,
    swipeDir: -1
  },
  {
    mode: 'alternating-axis',
    verticalRollBlocks: [false, true, false, true],
    blockRotationsX: [-90, -90, 90, 90],
    stagePitchX: -6,
    stageYawY: 8,
    apSliceMode: 'counter-rows',
    logoFoldDirX: -1,
    swipeDir: 1
  }
];

export const CinematicOutroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageLightRef = useRef<HTMLDivElement | null>(null);
  const apertureLineRef = useRef<HTMLDivElement | null>(null);
  const quoteStageRef = useRef<HTMLDivElement | null>(null);
  const quoteMotionWrapRef = useRef<HTMLDivElement | null>(null);
  const brandStageRef = useRef<HTMLDivElement | null>(null);
  const brandLockupRef = useRef<HTMLDivElement | null>(null);
  const apLogoAnchorRef = useRef<HTMLDivElement | null>(null);
  const apShellLightRef = useRef<HTMLSpanElement | null>(null);
  const apSolidImgRef = useRef<HTMLImageElement | null>(null);
  const rubikGridRef = useRef<HTMLDivElement | null>(null);
  const nameTrackRef = useRef<HTMLDivElement | null>(null);

  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prismRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frontLightRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const frontShadeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const topLightRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bottomLightRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rubikCellRefs = useRef<(HTMLDivElement | null)[]>([]);

  const quoteBlurPrimitiveRef = useRef<SVGFEGaussianBlurElement | null>(null);
  const brandBlurPrimitiveRef = useRef<SVGFEGaussianBlurElement | null>(null);
  const quoteRedOffsetRef = useRef<SVGFEOffsetElement | null>(null);
  const quoteBlueOffsetRef = useRef<SVGFEOffsetElement | null>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeIndexRef = useRef<number>(0);
  const transitionCountRef = useRef<number>(0);
  const isInViewportRef = useRef<boolean>(false);
  const isSequenceRunningRef = useRef<boolean>(false);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const holdTimerRef = useRef<gsap.core.Tween | null>(null);

  const setQuoteDirectionalBlur = useCallback((blurX: number, glitchOffset = 0) => {
    const prim = quoteBlurPrimitiveRef.current;
    const redOff = quoteRedOffsetRef.current;
    const blueOff = quoteBlueOffsetRef.current;
    const wrap = quoteMotionWrapRef.current;
    if (!prim || !wrap) return;
    const isLowPerf =
      typeof document !== 'undefined' && document.documentElement.dataset.perfTier === 'low';
    if (isLowPerf || (blurX <= 0.12 && Math.abs(glitchOffset) <= 0.08)) {
      prim.setAttribute('stdDeviation', '0 0');
      redOff?.setAttribute('dx', '0');
      blueOff?.setAttribute('dx', '0');
      wrap.style.filter = 'none';
    } else {
      prim.setAttribute('stdDeviation', `${blurX.toFixed(2)} 0`);
      redOff?.setAttribute('dx', `${glitchOffset.toFixed(2)}`);
      blueOff?.setAttribute('dx', `${(-glitchOffset).toFixed(2)}`);
      wrap.style.filter = 'url(#outro-quote-motion-blur)';
    }
  }, []);

  const setBrandDirectionalBlur = useCallback((blurX: number, target?: HTMLElement | null) => {
    const prim = brandBlurPrimitiveRef.current;
    const el = target ?? brandStageRef.current;
    if (!prim || !el) return;
    const isLowPerf =
      typeof document !== 'undefined' && document.documentElement.dataset.perfTier === 'low';
    if (isLowPerf || blurX <= 0.12) {
      prim.setAttribute('stdDeviation', '0 0');
      el.style.filter = 'none';
    } else {
      prim.setAttribute('stdDeviation', `${blurX.toFixed(2)} 0`);
      el.style.filter = 'url(#outro-brand-motion-blur)';
    }
  }, []);

  const runInterMessageRubikTransition = useCallback(
    (nextIdx: number) => {
      const quoteWrap = quoteMotionWrapRef.current;
      const brandStage = brandStageRef.current;
      const brandLockup = brandLockupRef.current;
      const apAnchor = apLogoAnchorRef.current;
      const apShellLight = apShellLightRef.current;
      const apSolidImg = apSolidImgRef.current;
      const rubikGrid = rubikGridRef.current;
      const nameTrack = nameTrackRef.current;
      const stageLight = stageLightRef.current;
      const apertureLine = apertureLineRef.current;
      const blocks = blockRefs.current.filter(Boolean) as HTMLDivElement[];
      const prisms = prismRefs.current.filter(Boolean) as HTMLDivElement[];
      const frontLights = frontLightRefs.current;
      const frontShades = frontShadeRefs.current;
      const topLights = topLightRefs.current;
      const bottomLights = bottomLightRefs.current;
      const rubikCells = rubikCellRefs.current.filter(Boolean) as HTMLDivElement[];

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (
        reducedMotion ||
        !quoteWrap ||
        !brandStage ||
        !brandLockup ||
        !apAnchor ||
        !apSolidImg ||
        !rubikGrid ||
        !nameTrack ||
        blocks.length < 4 ||
        prisms.length < 4
      ) {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
        return;
      }

      if (activeTimelineRef.current) {
        activeTimelineRef.current.kill();
      }
      if (holdTimerRef.current) {
        holdTimerRef.current.kill();
      }

      isSequenceRunningRef.current = true;

      const variant = FOLD_VARIANTS[transitionCountRef.current % FOLD_VARIANTS.length];
      transitionCountRef.current += 1;

      // Reset all transforms & filters to pristine rest geometry for exact measurement
      setQuoteDirectionalBlur(0);
      setBrandDirectionalBlur(0, brandStage);
      setBrandDirectionalBlur(0, apAnchor);
      gsap.set(quoteWrap, {
        x: 0,
        y: 0,
        z: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        autoAlpha: 1,
        clipPath: 'inset(0% 0% 0% 0%)'
      });
      gsap.set(brandStage, { autoAlpha: 1, x: 0 });
      gsap.set(brandLockup, { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, scale: 1 });
      // Harmonious lockup proportion (0.78) expanding cleanly to native 1.0 (+12-15% overall scale) when isolated
      gsap.set(apAnchor, {
        x: 0,
        y: 0,
        z: 0,
        scale: 0.78,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        autoAlpha: 1
      });
      gsap.set(apSolidImg, { opacity: 1 });
      gsap.set(rubikGrid, { opacity: 0 });
      gsap.set(rubikCells, { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1 });
      gsap.set(nameTrack, { x: 0, y: 0, z: 0, scale: 1, opacity: 1 });
      gsap.set(blocks, {
        x: 0,
        y: 0,
        z: 0,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        transformOrigin: '0% 50%'
      });
      frontLights.forEach((el) => el && gsap.set(el, { opacity: 0 }));
      frontShades.forEach((el) => el && gsap.set(el, { opacity: 0 }));
      topLights.forEach((el) => el && gsap.set(el, { opacity: 0 }));
      bottomLights.forEach((el) => el && gsap.set(el, { opacity: 0 }));
      if (apShellLight) gsap.set(apShellLight, { opacity: 0, xPercent: -120 });
      if (apertureLine) gsap.set(apertureLine, { opacity: 0, scaleX: 0.08 });
      if (stageLight) gsap.set(stageLight, { opacity: 0.06, xPercent: 14, scale: 0.96 });
      nameTrack.classList.remove('is-rubik-engaged');

      // Measure exact rendered block dimensions for mathematically watertight linked 3D kinematics
      const lockupRect = brandLockup.getBoundingClientRect();
      const apRect = apAnchor.getBoundingClientRect();
      const trackRect = nameTrack.getBoundingClientRect();
      const blkRects = blocks.map((b) => b.getBoundingClientRect());

      const halfDepth = Math.max(13, blkRects[0].height * 0.5);
      nameTrack.style.setProperty('--rubik-depth', `${halfDepth.toFixed(2)}px`);

      // Offset prism centers by -halfDepth so front letter faces sit flush at Z = 0 (native 1:1 sharpness)
      gsap.set(prisms, { z: -halfDepth, rotateX: 0, rotateY: 0, rotateZ: 0 });

      const lockupCenterX = lockupRect.left + lockupRect.width * 0.5;
      const apCenterX = apRect.left + apRect.width * 0.5;
      const apToStageCenterX = lockupCenterX - apCenterX;

      const restLeft = blkRects.map((r) => r.left - trackRect.left);
      const widths = blkRects.map((r) => r.width);
      const wordGap = Math.max(0, restLeft[3] - (restLeft[2] + widths[2]));
      const maxBlockW = Math.max(...widths);
      const trackToApCenterX = apCenterX - trackRect.left;
      const trackDockZ = -(maxBlockW * 0.34 + halfDepth + 20);

      // Linked accordion kinematics state (every edge stays 100% physically connected — zero slicing or gaps!)
      const restLeftTuple = [
        restLeft[0],
        restLeft[1],
        restLeft[2],
        restLeft[3]
      ] as [number, number, number, number];
      const widthsTuple = [widths[0], widths[1], widths[2], widths[3]] as [
        number,
        number,
        number,
        number
      ];
      const foldState = { a0: 0, a1: 0, a2: 0, a3: 0 };
      const applyLinkedAccordion = () => {
        const poses = computeLinkedAccordionPoses(
          [foldState.a0, foldState.a1, foldState.a2, foldState.a3],
          restLeftTuple,
          widthsTuple,
          wordGap
        );

        for (let i = 0; i < 4; i += 1) {
          const pose = poses[i];
          const blk = blocks[i];
          gsap.set(blk, {
            x: pose.dx,
            z: pose.z,
            rotateY: pose.rotateY
          });

          // Natural directional Lambertian shading responds directly to fold angle
          const shadeEl = frontShades[i];
          const lightEl = frontLights[i];
          if (shadeEl && !variant.verticalRollBlocks[i]) {
            shadeEl.style.opacity = pose.shadeOpacity.toFixed(3);
          }
          if (lightEl && !variant.verticalRollBlocks[i]) {
            lightEl.style.opacity = pose.lightOpacity.toFixed(3);
          }
        }
      };

      const swipeDir = variant.swipeDir;
      const swipeDist = 52;

      // Park brandStage hidden until quote exits (zero ghosting, zero blank frame)
      gsap.set(brandStage, { autoAlpha: 0, x: -swipeDir * swipeDist });

      const blurState = { quoteBlur: 0, quoteGlitch: 0, brandBlur: 0, apExitBlur: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          setQuoteDirectionalBlur(0);
          setBrandDirectionalBlur(0, brandStage);
          setBrandDirectionalBlur(0, apAnchor);
          quoteWrap.style.clipPath = '';
          nameTrack.classList.remove('is-rubik-engaged');
          isSequenceRunningRef.current = false;
          scheduleNextCycle();
        }
      });

      activeTimelineRef.current = tl;

      // =========================================================================
      // PHASE 1 (0.00s -> 0.28s): Crisp directional-blur swipe out of quote
      // =========================================================================
      tl.to(
        blurState,
        {
          quoteBlur: 1.9,
          duration: 0.18,
          ease: 'power2.in',
          onUpdate: () => setQuoteDirectionalBlur(blurState.quoteBlur)
        },
        0
      )
        .to(
          quoteWrap,
          {
            x: swipeDir * swipeDist,
            rotateX: -9,
            autoAlpha: 0,
            duration: 0.28,
            ease: 'power3.in'
          },
          0
        )
        .add(() => {
          setQuoteDirectionalBlur(0);
          blurState.quoteBlur = 0;
        }, 0.28);

      // =========================================================================
      // PHASE 2 (0.26s -> 0.72s): Choreographed staggered Brand Signature entry
      //         AP emblem micro-settles while ABHRADEEP PAL locks cleanly into plane
      // =========================================================================
      const brandEnterStart = 0.26;

      tl.set(
        brandStage,
        {
          x: -swipeDir * (swipeDist * 0.72)
        },
        brandEnterStart
      )
        .set(
          brandLockup,
          {
            rotateX: 7,
            scale: 0.985
          },
          brandEnterStart
        )
        .set(
          apAnchor,
          {
            scale: 0.72,
            rotateY: -12 * -swipeDir
          },
          brandEnterStart
        )
        .set(
          blocks,
          {
            x: -swipeDir * 12,
            z: -10,
            opacity: 0
          },
          brandEnterStart
        )
        .fromTo(
          blurState,
          { brandBlur: 1.6 },
          {
            brandBlur: 0,
            duration: 0.3,
            ease: 'power3.out',
            onUpdate: () => setBrandDirectionalBlur(blurState.brandBlur, brandStage)
          },
          brandEnterStart
        )
        .to(
          brandStage,
          {
            autoAlpha: 1,
            duration: 0.18,
            ease: 'power2.out'
          },
          brandEnterStart
        )
        .to(
          brandStage,
          {
            x: 0,
            duration: 0.42,
            ease: 'expo.out'
          },
          brandEnterStart
        )
        .to(
          brandLockup,
          {
            rotateX: 0,
            scale: 1,
            duration: 0.44,
            ease: 'expo.out'
          },
          brandEnterStart
        )
        .to(
          apAnchor,
          {
            scale: 0.78,
            rotateY: 0,
            duration: 0.46,
            ease: 'expo.out'
          },
          brandEnterStart
        )
        .to(
          blocks,
          {
            x: 0,
            z: 0,
            opacity: 1,
            duration: 0.36,
            stagger: { each: 0.032, from: 'start' },
            ease: 'power3.out'
          },
          brandEnterStart + 0.03
        )
        .add(() => {
          setBrandDirectionalBlur(0, brandStage);
        }, brandEnterStart + 0.44);

      if (stageLight) {
        tl.to(
          stageLight,
          {
            opacity: 0.14,
            xPercent: 8,
            scale: 1.02,
            duration: 0.46,
            ease: 'power2.out'
          },
          brandEnterStart + 0.04
        );
      }

      // =========================================================================
      // PHASE 3 (0.72s -> 1.40s): Poised read hold (~0.68s) + optical light sweep
      //         Tile bezels stay dormant during the read and awaken only as folding begins
      // =========================================================================
      const holdStart = 0.72;
      const foldStart = 1.4;
      const sweepStart = holdStart + 0.12;
      const seamWakeStart = foldStart - 0.09;

      const fLights = frontLights.filter(Boolean) as HTMLSpanElement[];
      if (fLights.length) {
        tl.fromTo(
          fLights,
          { opacity: 0 },
          {
            opacity: 0.16,
            duration: 0.18,
            stagger: { each: 0.055, from: 'start' },
            ease: 'power2.out'
          },
          sweepStart
        ).to(
          fLights,
          {
            opacity: 0,
            duration: 0.28,
            stagger: { each: 0.055, from: 'start' },
            ease: 'power2.inOut'
          },
          sweepStart + 0.14
        );
      }

      if (apShellLight) {
        tl.fromTo(
          apShellLight,
          { opacity: 0.28, xPercent: -120 },
          {
            xPercent: 130,
            opacity: 0,
            duration: 0.48,
            ease: 'power2.inOut'
          },
          holdStart + 0.04
        );
      }

      tl.add(() => {
        nameTrack.classList.add('is-rubik-engaged');
      }, seamWakeStart);

      // =========================================================================
      // PHASE 4 (1.40s -> 2.48s): Interconnected 3D Typographic Folding Variations
      //         All panels stay mathematically linked at their hinges — ZERO
      //         slicing, ZERO gaps, ZERO horizontal distortion
      // =========================================================================
      // Subtle cohesive perspective camera movement + smooth continuous centering glide
      tl.to(
        brandLockup,
        {
          rotateX: variant.stagePitchX * 0.9,
          rotateY: variant.stageYawY * 0.92,
          duration: 0.46,
          ease: 'power2.inOut'
        },
        foldStart
      )
        .to(
          brandLockup,
          {
            x: apToStageCenterX,
            duration: 1.0,
            ease: 'power3.inOut'
          },
          foldStart + 0.12
        )
        .to(
          brandLockup,
          {
            rotateX: 0,
            rotateY: 0,
            duration: 0.44,
            ease: 'expo.out'
          },
          foldStart + 0.8
        );

      if (stageLight) {
        tl.to(
          stageLight,
          {
            xPercent: 0,
            opacity: 0.2,
            scale: 1.08,
            duration: 0.94,
            ease: 'power2.inOut'
          },
          foldStart + 0.08
        );
      }

      // Optional vertical 90° cube roll (all 4 blocks in 'vertical-cube'; blocks 1 & 3 in 'alternating-axis')
      const rollDur = 0.4;
      const rollStagger = 0.055;
      const hasVerticalRoll = variant.verticalRollBlocks.some(Boolean);

      if (hasVerticalRoll) {
        const rollOrder = [3, 2, 1, 0];
        let stepCount = 0;
        rollOrder.forEach((blockIdx) => {
          if (!variant.verticalRollBlocks[blockIdx]) return;
          const tRoll = foldStart + stepCount * rollStagger;
          stepCount += 1;

          const prismEl = prisms[blockIdx];
          const fShade = frontShades[blockIdx];
          const targetRotX = variant.blockRotationsX[blockIdx];
          const orthoLight = targetRotX < 0 ? topLights[blockIdx] : bottomLights[blockIdx];

          tl.to(
            prismEl,
            {
              rotateX: targetRotX,
              duration: rollDur,
              ease: 'power3.inOut'
            },
            tRoll
          );

          if (fShade) {
            tl.to(
              fShade,
              {
                opacity: 0.46,
                duration: rollDur * 0.85,
                ease: 'power2.in'
              },
              tRoll
            );
          }

          if (orthoLight) {
            tl.fromTo(
              orthoLight,
              { opacity: 0 },
              {
                opacity: 0.28,
                duration: 0.16,
                ease: 'power2.out'
              },
              tRoll + rollDur * 0.48
            ).to(
              orthoLight,
              {
                opacity: 0,
                duration: 0.22,
                ease: 'power2.in'
              },
              tRoll + rollDur * 0.72
            );
          }
        });
      }

      // Linked zigzag accordion collapse: every panel edge stays physically tethered right into the AP logo!
      const accordionStart =
        variant.mode === 'vertical-cube'
          ? foldStart + 0.3
          : variant.mode === 'alternating-axis'
            ? foldStart + 0.14
            : foldStart;
      const accDur = variant.mode === 'vertical-cube' ? 0.5 : 0.58;
      const accStagger = 0.055;

      // Stagger right-to-left (a3 -> a2 -> a1 -> a0) while updating all 4 linked hinges in lockstep
      tl.to(
        foldState,
        {
          a3: 90,
          duration: accDur,
          ease: 'power3.inOut',
          onUpdate: applyLinkedAccordion
        },
        accordionStart
      )
        .to(
          foldState,
          {
            a2: 90,
            duration: accDur,
            ease: 'power3.inOut',
            onUpdate: applyLinkedAccordion
          },
          accordionStart + accStagger
        )
        .to(
          foldState,
          {
            a1: 90,
            duration: accDur,
            ease: 'power3.inOut',
            onUpdate: applyLinkedAccordion
          },
          accordionStart + accStagger * 2
        )
        .to(
          foldState,
          {
            a0: 90,
            duration: accDur,
            ease: 'power3.inOut',
            onUpdate: applyLinkedAccordion
          },
          accordionStart + accStagger * 3
        );

      // As the connected stack collapses to edge-on against the AP logo's right wall, glide it cleanly behind the AP cube silhouette
      const tuckStart = accordionStart + accDur * 0.48;
      const tuckDur = accDur * 0.56 + accStagger * 2;

      tl.to(
        nameTrack,
        {
          x: trackToApCenterX,
          z: trackDockZ,
          scale: 0.88,
          duration: tuckDur,
          ease: 'power3.inOut'
        },
        tuckStart
      ).to(
        nameTrack,
        {
          opacity: 0,
          duration: 0.22,
          ease: 'power2.in'
        },
        tuckStart + tuckDur - 0.24
      );

      // =========================================================================
      // PHASE 5: AP Logo 3x3 Solid Rubik's Lock-In & Smooth Isolation
      // =========================================================================
      const rubikLockStart = tuckStart + tuckDur * 0.64;

      tl.to(
        apSolidImg,
        {
          opacity: 0,
          duration: 0.08,
          ease: 'none'
        },
        rubikLockStart
      )
        .to(
          rubikGrid,
          {
            opacity: 1,
            duration: 0.08,
            ease: 'none'
          },
          rubikLockStart
        )
        .to(
          apAnchor,
          {
            rotateY: variant.stageYawY * 1.2,
            rotateX: variant.stagePitchX * 0.95,
            scale: 1.03,
            duration: 0.26,
            ease: 'power3.inOut'
          },
          rubikLockStart
        )
        .to(
          rubikCells,
          {
            rotateY: (i) => {
              const row = Math.floor(i / 3);
              if (variant.apSliceMode === 'mid-row') return row === 1 ? -90 : 0;
              if (variant.apSliceMode === 'counter-rows') return row === 0 ? -90 : row === 2 ? 90 : 0;
              return 0;
            },
            rotateX: (i) => {
              const col = i % 3;
              if (variant.apSliceMode === 'mid-col') return col === 1 ? 90 : 0;
              return 0;
            },
            z: (i) => {
              const row = Math.floor(i / 3);
              const col = i % 3;
              if (variant.apSliceMode === 'mid-row') return row === 1 ? 6 : 0;
              if (variant.apSliceMode === 'mid-col') return col === 1 ? 6 : 0;
              return row === 1 && col === 1 ? 0 : 5;
            },
            duration: 0.26,
            stagger: {
              each: 0.012,
              from: 'end'
            },
            ease: 'power3.inOut'
          },
          rubikLockStart
        )
        // Precision Rubik's click-lock into pristine isolated native 1.0 scale
        .to(
          rubikCells,
          {
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            z: 0,
            duration: 0.3,
            stagger: {
              each: 0.012,
              from: 'center'
            },
            ease: 'expo.out'
          },
          rubikLockStart + 0.26
        )
        .to(
          apAnchor,
          {
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            duration: 0.34,
            ease: 'expo.out'
          },
          rubikLockStart + 0.26
        )
        .to(
          apSolidImg,
          {
            opacity: 1,
            duration: 0.1,
            ease: 'power1.out'
          },
          rubikLockStart + 0.44
        )
        .to(
          rubikGrid,
          {
            opacity: 0,
            duration: 0.12,
            ease: 'power2.out'
          },
          rubikLockStart + 0.46
        );

      if (apShellLight) {
        tl.fromTo(
          apShellLight,
          { opacity: 0.38, xPercent: -130 },
          {
            xPercent: 140,
            opacity: 0,
            duration: 0.46,
            ease: 'power2.out'
          },
          rubikLockStart + 0.28
        );
      }

      // =========================================================================
      // PHASE 6: Poised Hold of Resolved AP Logo (0.62s), then Uninterrupted
      //          Geometric Unfold Directly From the AP Logo's Center Into the Next Quote
      // =========================================================================
      const logoHoldEnd = rubikLockStart + 1.12;
      const logoTurnDur = 0.26;
      const opticalHandoffAt = logoHoldEnd + logoTurnDur;
      const foldDirX = variant.logoFoldDirX;

      // Commit next quote while completely hidden, geometrically aligned inside the AP logo's center aperture
      tl.add(() => {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
        gsap.set(quoteWrap, {
          autoAlpha: 0,
          x: 0,
          y: 0,
          z: -24,
          scale: 0.985,
          rotateX: -foldDirX * 38,
          rotateY: 0,
          clipPath: 'inset(0% 40% 0% 40%)'
        });
      }, logoHoldEnd - 0.12);

      // Half 1: Resolved AP logo tilts cleanly 90° around X with subtle outward directional blur
      tl.to(
        apAnchor,
        {
          rotateX: foldDirX * 90,
          z: -16,
          scale: 1.04,
          duration: logoTurnDur,
          ease: 'power2.in'
        },
        logoHoldEnd
      )
        .to(
          blurState,
          {
            apExitBlur: 1.85,
            duration: logoTurnDur * 0.85,
            ease: 'power2.in',
            onUpdate: () => setBrandDirectionalBlur(blurState.apExitBlur, apAnchor)
          },
          logoHoldEnd + 0.03
        )
        .to(
          apAnchor,
          {
            autoAlpha: 0,
            duration: 0.05,
            ease: 'none'
          },
          opticalHandoffAt - 0.05
        )
        .set(
          brandStage,
          {
            autoAlpha: 0
          },
          opticalHandoffAt
        )
        .add(() => {
          setBrandDirectionalBlur(0, apAnchor);
          blurState.apExitBlur = 0;
        }, opticalHandoffAt);

      // Hairline architectural horizon sweeps outward from the AP logo's exact center
      if (apertureLine) {
        tl.fromTo(
          apertureLine,
          { opacity: 0, scaleX: 0.1 },
          {
            opacity: 0.34,
            scaleX: 0.82,
            duration: 0.2,
            ease: 'power2.out'
          },
          logoHoldEnd + 0.14
        ).to(
          apertureLine,
          {
            opacity: 0,
            scaleX: 1.06,
            duration: 0.26,
            ease: 'power2.inOut'
          },
          opticalHandoffAt + 0.05
        );
      }

      if (stageLight) {
        tl.to(
          stageLight,
          {
            opacity: 0.06,
            scale: 1.12,
            duration: 0.54,
            ease: 'power3.out'
          },
          logoHoldEnd + 0.14
        );
      }

      // Half 2: Next quote unfolds symmetrically from the AP logo's exact center footprint
      //         with refined directional Gaussian motion blur + delicate optical shimmer
      const quoteUnfoldStart = opticalHandoffAt - 0.02;

      tl.fromTo(
        blurState,
        { quoteBlur: 3.2 },
        {
          quoteBlur: 0,
          duration: 0.46,
          ease: 'expo.out',
          onUpdate: () => setQuoteDirectionalBlur(blurState.quoteBlur, blurState.quoteGlitch)
        },
        quoteUnfoldStart
      )
        .fromTo(
          blurState,
          { quoteGlitch: 0.85 },
          {
            quoteGlitch: -0.35,
            duration: 0.08,
            ease: 'power1.out',
            onUpdate: () => setQuoteDirectionalBlur(blurState.quoteBlur, blurState.quoteGlitch)
          },
          quoteUnfoldStart
        )
        .to(
          blurState,
          {
            quoteGlitch: 0,
            duration: 0.18,
            ease: 'power2.out',
            onUpdate: () => setQuoteDirectionalBlur(blurState.quoteBlur, blurState.quoteGlitch)
          },
          quoteUnfoldStart + 0.08
        )
        .to(
          quoteWrap,
          {
            autoAlpha: 1,
            duration: 0.18,
            ease: 'power2.out'
          },
          quoteUnfoldStart
        )
        .to(
          quoteWrap,
          {
            rotateX: 0,
            z: 0,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.58,
            ease: 'expo.out'
          },
          quoteUnfoldStart
        )
        .add(() => {
          blurState.quoteBlur = 0;
          blurState.quoteGlitch = 0;
          setQuoteDirectionalBlur(0, 0);
        }, quoteUnfoldStart + 0.48);
    },
    [setBrandDirectionalBlur, setQuoteDirectionalBlur]
  );

  const scheduleNextCycle = useCallback(() => {
    if (holdTimerRef.current) {
      holdTimerRef.current.kill();
    }
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    holdTimerRef.current = gsap.delayedCall(3.5, () => {
      if (!isInViewportRef.current || document.hidden) return;
      const nextIdx = (activeIndexRef.current + 1) % OUTRO_MESSAGES.length;
      runInterMessageRubikTransition(nextIdx);
    });
  }, [runInterMessageRubikTransition]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry?.isIntersecting);
        isInViewportRef.current = visible;

        if (visible && !document.hidden) {
          if (isSequenceRunningRef.current && activeTimelineRef.current) {
            activeTimelineRef.current.resume();
          } else {
            scheduleNextCycle();
          }
        } else {
          if (activeTimelineRef.current) {
            activeTimelineRef.current.pause();
          }
          if (holdTimerRef.current) {
            holdTimerRef.current.pause();
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(sectionEl);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        activeTimelineRef.current?.pause();
        holdTimerRef.current?.pause();
      } else if (isInViewportRef.current) {
        if (isSequenceRunningRef.current && activeTimelineRef.current) {
          activeTimelineRef.current.resume();
        } else {
          scheduleNextCycle();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      activeTimelineRef.current?.kill();
      holdTimerRef.current?.kill();
    };
  }, [scheduleNextCycle]);

  const currentMessage = OUTRO_MESSAGES[activeIndex] || OUTRO_MESSAGES[0];

  const handleSelectMessage = (targetIdx: number) => {
    if (targetIdx === activeIndexRef.current || isSequenceRunningRef.current) return;
    runInterMessageRubikTransition(targetIdx);
  };

  return (
    <section
      ref={sectionRef}
      className="cinematic-outro-section"
      aria-label="Portfolio Outro Sequence"
    >
      {/* Subtle 1D Horizontal Shutter-Blur SVG Filters */}
      <svg
        className="cinematic-outro-svg-filters"
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            id="outro-quote-motion-blur"
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              ref={quoteBlurPrimitiveRef}
              in="SourceGraphic"
              stdDeviation="0 0"
              result="blurred"
            />
            <feColorMatrix
              in="blurred"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="redOnly"
            />
            <feOffset ref={quoteRedOffsetRef} in="redOnly" dx="0" dy="0" result="redShift" />
            <feColorMatrix
              in="blurred"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="greenOnly"
            />
            <feColorMatrix
              in="blurred"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blueOnly"
            />
            <feOffset ref={quoteBlueOffsetRef} in="blueOnly" dx="0" dy="0" result="blueShift" />
            <feBlend in="redShift" in2="greenOnly" mode="screen" result="rg" />
            <feBlend in="rg" in2="blueShift" mode="screen" />
          </filter>
          <filter
            id="outro-brand-motion-blur"
            x="-12%"
            y="-12%"
            width="124%"
            height="124%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              ref={brandBlurPrimitiveRef}
              in="SourceGraphic"
              stdDeviation="0 0"
            />
          </filter>
        </defs>
      </svg>

      <div className="cinematic-outro-inner">
        {/* Top Meta Header */}
        <div className="cinematic-outro-meta">
          <div className="cinematic-outro-eyebrow">
            <span className="cinematic-outro-rule" />
            <span>07 / Epilogue</span>
          </div>
          <div className="cinematic-outro-counter" aria-hidden="true">
            <span>{String(activeIndex + 1).padStart(2, '0')}</span>
            <span className="cinematic-outro-counter__slash">/</span>
            <span>{String(OUTRO_MESSAGES.length).padStart(2, '0')}</span>
          </div>
        </div>

        {/* Central 3D Stage */}
        <div className="cinematic-outro-viewport">
          {/* Restrained Responsive Key Light Tracking the Folding Geometry */}
          <div
            ref={stageLightRef}
            className="cinematic-outro-stage-light"
            aria-hidden="true"
          />

          {/* Subtle Hairline Optical Horizon Bridging AP Logo -> Next Quote */}
          <div
            ref={apertureLineRef}
            className="cinematic-outro-aperture-line"
            aria-hidden="true"
          />

          {/* Layer A: Rotating Message Stage */}
          <div
            ref={quoteStageRef}
            className="cinematic-outro-quote-stage"
            aria-live="polite"
          >
            <div
              ref={quoteMotionWrapRef}
              className="cinematic-outro-quote-motion-wrap"
            >
              {currentMessage.variant === 'karan-aujla' ? (
                <blockquote className="outro-msg-karan">
                  <p className="outro-msg-karan__quote">
                    {currentMessage.text.toUpperCase()}
                  </p>
                  {currentMessage.attribution && (
                    <footer className="outro-msg-karan__author">
                      {currentMessage.attribution.toUpperCase()}
                    </footer>
                  )}
                </blockquote>
              ) : currentMessage.variant === 'finale' ? (
                <div className="outro-msg-finale">
                  <span className="outro-msg-finale__text">
                    {currentMessage.text}
                  </span>
                </div>
              ) : (
                <h2 className="outro-msg-editorial">
                  <span>{currentMessage.leadText || currentMessage.text}</span>
                  {currentMessage.italicAccent && (
                    <em>{currentMessage.italicAccent}</em>
                  )}
                </h2>
              )}
            </div>
          </div>

          {/* Layer B: Enlarged Brand Signature (+12.5%) with Linked 3D Typographic Panels */}
          <div
            ref={brandStageRef}
            className="cinematic-outro-brand-stage"
            aria-hidden="true"
          >
            <div ref={brandLockupRef} className="outro-brand-lockup-3d">
              {/* Original AP Logo (142px native isolated scale) with Matte 3x3 Rubik's Matrix */}
              <div ref={apLogoAnchorRef} className="outro-ap-cube-anchor">
                <div className="outro-ap-cube-shell">
                  <span className="outro-ap-shell-light-clip" aria-hidden="true">
                    <span ref={apShellLightRef} className="outro-ap-shell-light" />
                  </span>
                  <div className="outro-ap-logo-frame">
                    <picture className="block w-full h-full">
                      <source srcSet="/APPLOGOV4-192.webp" type="image/webp" />
                      <img
                        ref={apSolidImgRef}
                        src="/APPLOGOV4.png"
                        alt="AP Logo"
                        width={142}
                        height={142}
                        loading="lazy"
                        decoding="async"
                        className="outro-ap-solid-img"
                      />
                    </picture>

                    {/* 3x3 Rubik's Cube Facet Matrix aligned 1:1 with the AP logo */}
                    <div ref={rubikGridRef} className="outro-ap-rubik-grid">
                      {RUBIK_CELLS.map((cell) => (
                        <div
                          key={cell.idx}
                          ref={(el) => {
                            rubikCellRefs.current[cell.idx] = el;
                          }}
                          className="outro-ap-rubik-cell"
                        >
                          <span
                            className="outro-ap-rubik-cell__front"
                            style={{
                              backgroundPosition: `${cell.bgX}% ${cell.bgY}%`
                            }}
                          />
                          <span className="outro-ap-rubik-cell__side outro-ap-rubik-cell__side--right" />
                          <span className="outro-ap-rubik-cell__side outro-ap-rubik-cell__side--left" />
                          <span className="outro-ap-rubik-cell__side outro-ap-rubik-cell__side--top" />
                          <span className="outro-ap-rubik-cell__side outro-ap-rubik-cell__side--bottom" />
                          <span className="outro-ap-rubik-cell__side outro-ap-rubik-cell__side--back" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ABHRADEEP PAL: 4 Linked Matte 3D Typographic Panels */}
              <div ref={nameTrackRef} className="outro-name-3d-track">
                {RUBIK_NAME_BLOCKS.map((seg, idx) => (
                  <div
                    key={seg.id}
                    ref={(el) => {
                      blockRefs.current[idx] = el;
                    }}
                    className={`outro-rubik-block ${
                      seg.hasWordGapBefore ? 'has-word-gap-before' : ''
                    }`}
                  >
                    <span className="outro-rubik-block__sizer" aria-hidden="true">
                      {seg.chars}
                    </span>

                    <div
                      ref={(el) => {
                        prismRefs.current[idx] = el;
                      }}
                      className="outro-rubik-prism"
                    >
                      {/* Front Face (Z = 0 at rest): Crisp Physical Extension of the Typography */}
                      <span className="outro-rubik-face outro-rubik-face--front">
                        <span className="outro-rubik-chars">{seg.chars}</span>
                        <span
                          ref={(el) => {
                            frontLightRefs.current[idx] = el;
                          }}
                          className="outro-rubik-face__light"
                        />
                        <span
                          ref={(el) => {
                            frontShadeRefs.current[idx] = el;
                          }}
                          className="outro-rubik-face__shade"
                        />
                      </span>

                      {/* Top 90° Matte Typographic Plane */}
                      <span className="outro-rubik-face outro-rubik-face--top">
                        <span
                          ref={(el) => {
                            topLightRefs.current[idx] = el;
                          }}
                          className="outro-rubik-face__ortho-light"
                        />
                      </span>

                      {/* Bottom 90° Matte Typographic Plane */}
                      <span className="outro-rubik-face outro-rubik-face--bottom">
                        <span
                          ref={(el) => {
                            bottomLightRefs.current[idx] = el;
                          }}
                          className="outro-rubik-face__ortho-light"
                        />
                      </span>

                      {/* Matte Left & Right Typographic Thickness Walls */}
                      <span className="outro-rubik-face outro-rubik-face--left" />
                      <span className="outro-rubik-face outro-rubik-face--right" />

                      {/* Matte Back Face */}
                      <span className="outro-rubik-face outro-rubik-face--back" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Editorial Chapter Progress Indicator */}
        <div
          className="cinematic-outro-progress"
          role="tablist"
          aria-label="Outro sequence messages"
        >
          {OUTRO_MESSAGES.map((msg, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={msg.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Message ${idx + 1}: ${msg.text}`}
                onClick={() => handleSelectMessage(idx)}
                className={`cinematic-outro-tick ${isActive ? 'is-active' : ''}`}
              >
                <span className="cinematic-outro-tick__bar" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
