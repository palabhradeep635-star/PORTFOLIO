import React, { useEffect, useRef, useState, useMemo } from 'react';
import gsap from 'gsap';
import {
  selectContextAwareMessage,
  useLoadingMessage,
  useWrappedLoadingMessage,
} from './useLoadingMessage';
import type { LoadingMessageDefinition } from './loadingMessages';
import { useLoadingProgress } from './useLoadingProgress';
import './loader.css';

export interface PortfolioLoaderProps {
  variant?: 'default' | 'wrapped' | 'wrapped-closing';
  externalReady?: boolean;
  criticalAssetSrc?: string;
  onExitStart?: () => void;
  onComplete?: () => void;
}

interface TokenizedWord {
  word: string;
  isAccent: boolean;
}

interface WrappedColorPalette {
  bg: string;
  fg: string;
  accent: string;
  accent2: string;
  shadow: string;
  hero: string;
  tile1: string;
  tile2: string;
  wipe: string;
}

const WRAPPED_CHAPTER_COUNT = 13;

const WRAPPED_CHAPTER_SWATCHES: readonly string[] = [
  '#f5b8c8',
  '#D8F65B',
  '#FFF0D6',
  '#8DE5DB',
  '#FF86B4',
  '#FFCF54',
  '#B7A0FF',
  '#D8F65B',
  '#FFF0D6',
  '#8DE5DB',
  '#FF86B4',
  '#FFCF54',
  '#dce99c',
];

const WRAPPED_CLOSING_MESSAGES: readonly {
  id: string;
  text: string;
  accentPhrase: string;
  kickerLabel: string;
}[] = [
  {
    id: 'wrapped_close_1',
    text: 'Returning to the portfolio.',
    accentPhrase: 'the portfolio.',
    kickerLabel: 'RETURNING',
  },
  {
    id: 'wrapped_close_2',
    text: 'Restoring your exact place.',
    accentPhrase: 'exact place.',
    kickerLabel: 'RESTORING',
  },
  {
    id: 'wrapped_close_3',
    text: 'Back to the engineering dossier.',
    accentPhrase: 'engineering dossier.',
    kickerLabel: 'DOSSIER',
  },
  {
    id: 'wrapped_close_4',
    text: '2026 Wrapped archived. Welcome back.',
    accentPhrase: 'Welcome back.',
    kickerLabel: 'ARCHIVED',
  },
];

const WRAPPED_GREETING_PALETTES: Record<string, WrappedColorPalette> = {
  wrapped_2026_year: {
    bg: '#bdb4f4',
    fg: '#25213d',
    accent: '#f5b8c8',
    accent2: '#dce99c',
    shadow: '#7868b7',
    hero: '#f6ebdd',
    tile1: '#dce99c',
    tile2: '#f5b8c8',
    wipe: '#f5b8c8',
  },
  wrapped_one_experience: {
    bg: '#D8F65B',
    fg: '#26351C',
    accent: '#FF86B4',
    accent2: '#B7A0FF',
    shadow: '#7DA52A',
    hero: '#F7FBE2',
    tile1: '#FF86B4',
    tile2: '#FFF0D6',
    wipe: '#bdb4f4',
  },
  wrapped_engineering_unwrapped: {
    bg: '#8DE5DB',
    fg: '#173D45',
    accent: '#B7A0FF',
    accent2: '#FFCF54',
    shadow: '#32978E',
    hero: '#F1FFFC',
    tile1: '#FFCF54',
    tile2: '#f5b8c8',
    wipe: '#bdb4f4',
  },
  wrapped_have_you_explored: {
    bg: '#FF86B4',
    fg: '#351A55',
    accent: '#FFCF54',
    accent2: '#8DE5DB',
    shadow: '#AD3C6D',
    hero: '#FFF3F8',
    tile1: '#FFCF54',
    tile2: '#8DE5DB',
    wipe: '#bdb4f4',
  },
  wrapped_take_a_look: {
    bg: '#FFCF54',
    fg: '#321B54',
    accent: '#FF86B4',
    accent2: '#8DE5DB',
    shadow: '#B47A17',
    hero: '#FFF9E5',
    tile1: '#f5b8c8',
    tile2: '#dce99c',
    wipe: '#bdb4f4',
  },
  wrapped_year_of_building: {
    bg: '#B7A0FF',
    fg: '#25213d',
    accent: '#D8F65B',
    accent2: '#FF86B4',
    shadow: '#725EC2',
    hero: '#F6EBDD',
    tile1: '#D8F65B',
    tile2: '#FF86B4',
    wipe: '#f5b8c8',
  },
  wrapped_annual_recap: {
    bg: '#FFF0D6',
    fg: '#39244D',
    accent: '#FF86B4',
    accent2: '#D8F65B',
    shadow: '#C88E68',
    hero: '#FFFFFF',
    tile1: '#f5b8c8',
    tile2: '#8DE5DB',
    wipe: '#bdb4f4',
  },
};

const DEFAULT_WRAPPED_PALETTE = WRAPPED_GREETING_PALETTES.wrapped_2026_year;

function tokenizeMessageWords(
  text: string,
  accentPhrase?: string
): TokenizedWord[] {
  const rawWords = text.trim().split(/\s+/);
  if (!accentPhrase) {
    return rawWords.map((word) => ({ word, isAccent: false }));
  }

  const lowerText = text.toLowerCase();
  const lowerAccent = accentPhrase.toLowerCase().trim();
  const accentStartChar = lowerText.indexOf(lowerAccent);

  if (accentStartChar === -1) {
    return rawWords.map((word) => ({ word, isAccent: false }));
  }

  const accentEndChar = accentStartChar + lowerAccent.length;
  const result: TokenizedWord[] = [];
  let searchCursor = 0;

  for (const word of rawWords) {
    const wordPos = text.indexOf(word, searchCursor);
    const wordEnd = wordPos + word.length;
    searchCursor = wordEnd;
    const isAccent = wordPos >= accentStartChar && wordEnd <= accentEndChar + 1;
    result.push({ word, isAccent });
  }

  return result;
}

export const PortfolioLoader: React.FC<PortfolioLoaderProps> = ({
  variant = 'default',
  externalReady = true,
  criticalAssetSrc,
  onExitStart,
  onComplete,
}) => {
  const defaultGreeting = useLoadingMessage();
  const wrappedGreeting = useWrappedLoadingMessage();

  const isWrappedVariant = variant === 'wrapped';
  const isWrappedClosingVariant = variant === 'wrapped-closing';

  const closingGreeting = useMemo(() => {
    const idx = Math.floor(Math.random() * WRAPPED_CLOSING_MESSAGES.length);
    return WRAPPED_CLOSING_MESSAGES[idx];
  }, []);

  const initialGreeting = isWrappedVariant ? wrappedGreeting : defaultGreeting;

  const [activeMessage, setActiveMessage] = useState<LoadingMessageDefinition>(
    initialGreeting.message
  );

  const activeWrappedPalette = useMemo<WrappedColorPalette>(() => {
    return WRAPPED_GREETING_PALETTES[activeMessage.id] || DEFAULT_WRAPPED_PALETTE;
  }, [activeMessage.id]);

  const { progressRatio, isIndeterminate, isReady } =
    useLoadingProgress(criticalAssetSrc);

  const effectiveReady = isWrappedClosingVariant ? true : isReady && externalReady;

  const [isDismissed, setIsDismissed] = useState(false);
  const [timelineProgress, setTimelineProgress] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const accentplaneRef = useRef<HTMLDivElement | null>(null);
  const underplaneRef = useRef<HTMLDivElement | null>(null);

  // Minimal Default Portfolio Loader Refs
  const minimalBrandRef = useRef<HTMLDivElement | null>(null);
  const minimalBarWrapRef = useRef<HTMLDivElement | null>(null);
  const minimalGreetingInnerRef = useRef<HTMLParagraphElement | null>(null);

  // Wrapped Poster-Story & Wrapped Closing Loader Refs
  const kickerRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const wrappedHeaderRef = useRef<HTMLElement | null>(null);
  const wrappedHeroBlockRef = useRef<HTMLDivElement | null>(null);
  const wrappedClosingSealRef = useRef<HTMLDivElement | null>(null);
  const wrappedMedalLeftRef = useRef<HTMLDivElement | null>(null);
  const wrappedMedalRightRef = useRef<HTMLDivElement | null>(null);
  const wrappedRibbonTopRef = useRef<HTMLDivElement | null>(null);
  const wrappedRibbonBottomRef = useRef<HTMLDivElement | null>(null);
  const wrappedSculptRef = useRef<HTMLDivElement | null>(null);
  const wrappedBridgeRef = useRef<HTMLDivElement | null>(null);
  const wrappedFooterRef = useRef<HTMLElement | null>(null);

  const onExitStartRef = useRef(onExitStart);
  const onCompleteRef = useRef(onComplete);
  onExitStartRef.current = onExitStart;
  onCompleteRef.current = onComplete;

  const introCompletedRef = useRef<boolean>(false);
  const isReadyRef = useRef<boolean>(effectiveReady);
  const exitStartedRef = useRef<boolean>(false);
  const completedRef = useRef<boolean>(false);
  const triggerExitRef = useRef<(() => void) | null>(null);
  const shownIdsRef = useRef<string[]>([initialGreeting.message.id]);

  const tokenizedWords = useMemo(() => {
    if (isWrappedClosingVariant) {
      return tokenizeMessageWords(
        closingGreeting.text,
        closingGreeting.accentPhrase
      );
    }
    return tokenizeMessageWords(activeMessage.text, activeMessage.accentPhrase);
  }, [
    isWrappedClosingVariant,
    closingGreeting.text,
    closingGreeting.accentPhrase,
    activeMessage.text,
    activeMessage.accentPhrase,
  ]);

  // Immediately exit as soon as both intro reveal AND asset readiness are complete
  useEffect(() => {
    isReadyRef.current = effectiveReady;
    if (effectiveReady && introCompletedRef.current && !exitStartedRef.current) {
      triggerExitRef.current?.();
    }
  }, [effectiveReady]);

  // Smoothly cross-rotate to a second contextual greeting from the 150+ library midway (~1.25s) during default loader
  useEffect(() => {
    if (isWrappedVariant || isWrappedClosingVariant) return;

    const rotateTimer = window.setTimeout(() => {
      if (exitStartedRef.current || completedRef.current) {
        return;
      }
      const greetingEl = minimalGreetingInnerRef.current;
      if (!greetingEl) return;

      gsap.to(greetingEl, {
        yPercent: -105,
        opacity: 0,
        duration: 0.24,
        ease: 'power2.in',
        onComplete: () => {
          if (exitStartedRef.current || completedRef.current) return;
          const nextSelected = selectContextAwareMessage(
            new Date(),
            shownIdsRef.current
          );
          shownIdsRef.current.push(nextSelected.message.id);
          setActiveMessage(nextSelected.message);

          gsap.fromTo(
            greetingEl,
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.38,
              ease: 'power3.out',
            }
          );
        },
      });
    }, 1250);

    return () => window.clearTimeout(rotateTimer);
  }, [isWrappedVariant, isWrappedClosingVariant]);

  useEffect(() => {
    const finishLoader = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      setIsDismissed(true);
      onCompleteRef.current?.();
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setTimelineProgress(1);
      onExitStartRef.current?.();
      const timer = window.setTimeout(finishLoader, 150);
      return () => window.clearTimeout(timer);
    }

    const ctx = gsap.context(() => {
      const runPhase4Exit = () => {
        if (exitStartedRef.current || completedRef.current) return;
        exitStartedRef.current = true;
        setTimelineProgress(1);

        const exitTl = gsap.timeline({
          onStart: () => {
            onExitStartRef.current?.();
          },
          onComplete: finishLoader,
        });

        if (isWrappedVariant) {
          // 1. 13-Segment Story Bar rapid completion wave
          const storySegs = wrappedHeaderRef.current
            ? Array.from(
                wrappedHeaderRef.current.querySelectorAll<HTMLElement>(
                  '.wrapped-loader-story-seg'
                )
              )
            : [];
          if (storySegs.length > 0) {
            exitTl.to(
              storySegs,
              {
                scaleY: 1.85,
                opacity: 0,
                duration: 0.22,
                stagger: 0.012,
                ease: 'power2.in',
              },
              0
            );
          }

          // 2. Word-by-word masked upward headline exit
          const exitWords = headlineRef.current
            ? Array.from(
                headlineRef.current.querySelectorAll<HTMLElement>(
                  '.portfolio-loader-word'
                )
              )
            : [];
          if (exitWords.length > 0) {
            exitTl.to(
              exitWords,
              {
                yPercent: -120,
                rotateZ: -4,
                opacity: 0,
                duration: 0.3,
                stagger: 0.02,
                ease: 'power3.in',
              },
              0
            );
          }

          // 3. Left & Right Floating Medals fold inward behind the 3D '26 emblem
          if (wrappedMedalLeftRef.current) {
            exitTl.to(
              wrappedMedalLeftRef.current,
              {
                x: 44,
                rotate: -26,
                scale: 0.38,
                opacity: 0,
                duration: 0.34,
                ease: 'back.in(1.9)',
              },
              0.02
            );
          }
          if (wrappedMedalRightRef.current) {
            exitTl.to(
              wrappedMedalRightRef.current,
              {
                x: -44,
                rotate: 26,
                scale: 0.38,
                opacity: 0,
                duration: 0.34,
                ease: 'back.in(1.9)',
              },
              0.04
            );
          }

          // 4. Kicker, Bridge, Header & Dock recede cleanly
          const chromeParts = [
            kickerRef.current,
            wrappedBridgeRef.current,
            wrappedFooterRef.current,
            wrappedHeaderRef.current,
          ].filter(Boolean);
          if (chromeParts.length > 0) {
            exitTl.to(
              chromeParts,
              {
                y: -22,
                scale: 0.94,
                opacity: 0,
                duration: 0.32,
                stagger: 0.02,
                ease: 'power3.in',
              },
              0.02
            );
          }

          // 5. 3D Gyro Sculpture & Organic Ribbons accelerate outward
          const decorParts = [
            wrappedRibbonTopRef.current,
            wrappedRibbonBottomRef.current,
            wrappedSculptRef.current,
          ].filter(Boolean);
          if (decorParts.length > 0) {
            exitTl.to(
              decorParts,
              {
                scale: 1.36,
                rotate: '+=52',
                opacity: 0,
                duration: 0.44,
                ease: 'power3.in',
              },
              0.04
            );
          }

          // 6. Monumental 3D Extruded '26 Emblem performs a camera push through the lens
          if (wrappedHeroBlockRef.current) {
            exitTl.to(
              wrappedHeroBlockRef.current,
              {
                scale: 1.44,
                rotate: -11,
                y: -14,
                opacity: 0,
                duration: 0.42,
                ease: 'expo.in',
              },
              0.06
            );
          }

          // 7. Main Poster Canvas contracts via a circular Iris Portal clip-path
          if (curtainRef.current) {
            exitTl.fromTo(
              curtainRef.current,
              {
                clipPath: 'circle(145% at 50% 50%)',
                scale: 1,
              },
              {
                clipPath: 'circle(0% at 50% 50%)',
                scale: 1.04,
                duration: 0.56,
                ease: 'expo.inOut',
              },
              0.14
            );
          }

          // 8. Twin Chromatic Split Planes part cleanly left and right to unveil Scene 01
          if (underplaneRef.current) {
            exitTl.to(
              underplaneRef.current,
              {
                xPercent: -103,
                duration: 0.58,
                ease: 'expo.inOut',
              },
              0.24
            );
          }

          if (accentplaneRef.current) {
            exitTl.to(
              accentplaneRef.current,
              {
                xPercent: 103,
                duration: 0.58,
                ease: 'expo.inOut',
              },
              0.26
            );
          }
        } else if (isWrappedClosingVariant) {
          // Simple, minimal Wrapped outro exit: masked text slide + clean curtain lift
          if (minimalGreetingInnerRef.current) {
            exitTl.to(
              minimalGreetingInnerRef.current,
              {
                yPercent: -108,
                opacity: 0,
                duration: 0.22,
                ease: 'power3.in',
              },
              0
            );
          }

          const centerNodes = [
            minimalBrandRef.current,
            minimalBarWrapRef.current,
          ].filter(Boolean);

          if (centerNodes.length > 0) {
            exitTl.to(
              centerNodes,
              {
                y: -12,
                opacity: 0,
                duration: 0.24,
                stagger: 0.03,
                ease: 'power2.in',
              },
              0.02
            );
          }

          if (curtainRef.current) {
            exitTl.to(
              curtainRef.current,
              {
                yPercent: -101,
                duration: 0.48,
                ease: 'expo.inOut',
              },
              0.06
            );
          }

          if (underplaneRef.current) {
            exitTl.to(
              underplaneRef.current,
              {
                yPercent: -101,
                duration: 0.44,
                ease: 'expo.inOut',
              },
              0.12
            );
          }
        } else {
          // Minimal Default Portfolio Loader Exit: Masked vertical translation + smooth curtain lift
          if (minimalGreetingInnerRef.current) {
            exitTl.to(
              minimalGreetingInnerRef.current,
              {
                yPercent: -108,
                opacity: 0,
                duration: 0.26,
                ease: 'power3.in',
              },
              0
            );
          }

          const centerNodes = [
            minimalBrandRef.current,
            minimalBarWrapRef.current,
          ].filter(Boolean);

          if (centerNodes.length > 0) {
            exitTl.to(
              centerNodes,
              {
                y: -14,
                opacity: 0,
                duration: 0.26,
                stagger: 0.03,
                ease: 'power2.in',
              },
              0.02
            );
          }

          if (curtainRef.current) {
            exitTl.to(
              curtainRef.current,
              {
                yPercent: -101,
                duration: 0.52,
                ease: 'expo.inOut',
              },
              0.08
            );
          }

          if (underplaneRef.current) {
            exitTl.to(
              underplaneRef.current,
              {
                yPercent: -101,
                duration: 0.48,
                ease: 'expo.inOut',
              },
              0.14
            );
          }
        }
      };

      triggerExitRef.current = runPhase4Exit;

      const introTl = gsap.timeline({
        onUpdate: () => {
          setTimelineProgress(introTl.progress());
        },
        onComplete: () => {
          setTimelineProgress(1);
          introCompletedRef.current = true;
          if (isReadyRef.current) {
            runPhase4Exit();
          }
        },
      });

      if (isWrappedVariant) {
        const wordNodes = headlineRef.current
          ? Array.from(
              headlineRef.current.querySelectorAll<HTMLElement>(
                '.portfolio-loader-word'
              )
            )
          : [];

        if (wrappedRibbonTopRef.current) {
          introTl.fromTo(
            wrappedRibbonTopRef.current,
            { scale: 0.55, rotate: 24, opacity: 0 },
            {
              scale: 1,
              rotate: -32,
              opacity: 0.85,
              duration: 0.78,
              ease: 'back.out(1.4)',
            },
            0
          );
        }

        if (wrappedRibbonBottomRef.current) {
          introTl.fromTo(
            wrappedRibbonBottomRef.current,
            { scale: 0.45, rotate: 12, opacity: 0 },
            {
              scale: 0.72,
              rotate: 48,
              opacity: 0.82,
              duration: 0.82,
              ease: 'back.out(1.4)',
            },
            0.04
          );
        }

        if (wrappedSculptRef.current) {
          introTl.fromTo(
            wrappedSculptRef.current,
            { scale: 0.7, opacity: 0 },
            {
              scale: 1,
              opacity: 0.78,
              duration: 0.85,
              ease: 'power3.out',
            },
            0.05
          );
        }

        if (wrappedHeaderRef.current) {
          introTl.fromTo(
            wrappedHeaderRef.current,
            { y: -24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.42,
              ease: 'power3.out',
            },
            0.02
          );
        }

        if (kickerRef.current) {
          introTl.fromTo(
            kickerRef.current,
            { y: 18, opacity: 0, scale: 0.92 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.42,
              ease: 'back.out(1.6)',
            },
            0.08
          );
        }

        if (wrappedHeroBlockRef.current) {
          introTl.fromTo(
            wrappedHeroBlockRef.current,
            { scale: 0.58, rotate: 9, y: 28, opacity: 0 },
            {
              scale: 1,
              rotate: -5,
              y: 0,
              opacity: 1,
              duration: 0.72,
              ease: 'back.out(1.65)',
            },
            0.1
          );
        }

        if (wrappedMedalLeftRef.current) {
          introTl.fromTo(
            wrappedMedalLeftRef.current,
            { scale: 0.4, rotate: -24, x: 30, opacity: 0 },
            {
              scale: 1,
              rotate: -9,
              x: 0,
              opacity: 1,
              duration: 0.62,
              ease: 'back.out(1.9)',
            },
            0.22
          );
        }

        if (wrappedMedalRightRef.current) {
          introTl.fromTo(
            wrappedMedalRightRef.current,
            { scale: 0.4, rotate: 24, x: -30, opacity: 0 },
            {
              scale: 1,
              rotate: 8,
              x: 0,
              opacity: 1,
              duration: 0.62,
              ease: 'back.out(1.9)',
            },
            0.27
          );
        }

        if (wordNodes.length > 0) {
          introTl.fromTo(
            wordNodes,
            {
              yPercent: 118,
              rotateZ: 4,
              scale: 0.92,
              opacity: 0,
            },
            {
              yPercent: 0,
              rotateZ: 0,
              scale: 1,
              opacity: 1,
              duration: 0.54,
              stagger: 0.045,
              ease: 'power4.out',
            },
            0.2
          );
        }

        if (wrappedBridgeRef.current) {
          introTl.fromTo(
            wrappedBridgeRef.current,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.42,
              ease: 'power2.out',
            },
            0.38
          );
        }

        if (wrappedFooterRef.current) {
          introTl.fromTo(
            wrappedFooterRef.current,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              ease: 'power3.out',
            },
            0.12
          );
        }

        introTl.to({}, { duration: 1.55 });
      } else if (isWrappedClosingVariant) {
        // Simple, minimal Wrapped Outro choreography: centered AP emblem + thin bar + 1 clean line
        if (minimalBrandRef.current) {
          introTl.fromTo(
            minimalBrandRef.current,
            { y: 10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.28,
              ease: 'power3.out',
            },
            0
          );
        }

        if (minimalBarWrapRef.current) {
          introTl.fromTo(
            minimalBarWrapRef.current,
            { scaleX: 0.6, opacity: 0 },
            {
              scaleX: 1,
              opacity: 1,
              duration: 0.26,
              ease: 'power2.out',
            },
            0.04
          );
        }

        if (minimalGreetingInnerRef.current) {
          introTl.fromTo(
            minimalGreetingInnerRef.current,
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.34,
              ease: 'power3.out',
            },
            0.08
          );
        }

        introTl.to({}, { duration: 0.48 });
      } else {
        // Minimal Default Portfolio Loader Choreography
        if (minimalBrandRef.current) {
          introTl.fromTo(
            minimalBrandRef.current,
            { y: 12, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.34,
              ease: 'power3.out',
            },
            0
          );
        }

        if (minimalBarWrapRef.current) {
          introTl.fromTo(
            minimalBarWrapRef.current,
            { scaleX: 0.75, opacity: 0 },
            {
              scaleX: 1,
              opacity: 1,
              duration: 0.32,
              ease: 'power2.out',
            },
            0.06
          );
        }

        if (minimalGreetingInnerRef.current) {
          introTl.fromTo(
            minimalGreetingInnerRef.current,
            { yPercent: 108, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.44,
              ease: 'power3.out',
            },
            0.1
          );
        }

        introTl.to({}, { duration: 0.42 });
      }
    }, rootRef);

    const kickDelayMs = isWrappedClosingVariant ? 750 : 1250;
    const hardDismissMs = isWrappedClosingVariant ? 1200 : 1850;

    const exitKickTimer = window.setTimeout(() => {
      if (!exitStartedRef.current && !completedRef.current) {
        introCompletedRef.current = true;
        isReadyRef.current = true;
        triggerExitRef.current?.();
      }
    }, kickDelayMs);

    const hardDismissTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        onExitStartRef.current?.();
        finishLoader();
      }
    }, hardDismissMs);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerExitRef.current?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(exitKickTimer);
      window.clearTimeout(hardDismissTimer);
      window.removeEventListener('keydown', handleKeyDown);
      ctx.revert();
    };
  }, [isWrappedVariant, isWrappedClosingVariant]);

  if (isDismissed) {
    return null;
  }

  const assetScale =
    progressRatio !== null ? Math.max(0.15, Math.min(1, progressRatio)) : 1;
  const clampedScale = Math.max(
    0.06,
    Math.min(1, timelineProgress * 0.8 + assetScale * 0.2)
  );
  const displayPercent = Math.min(
    100,
    Math.max(1, Math.round(clampedScale * 100))
  );
  const activeWrappedChapters = Math.max(
    1,
    Math.min(
      WRAPPED_CHAPTER_COUNT,
      Math.ceil(clampedScale * WRAPPED_CHAPTER_COUNT)
    )
  );

  const wrappedPhaseLabel =
    clampedScale < 0.35
      ? 'CURATING 2026 ARCHIVE'
      : clampedScale < 0.8
      ? `SYNCING CHAPTER ${String(activeWrappedChapters).padStart(2, '0')} / 13`
      : '13 CHAPTERS READY';

  // ============================================================================
  // VARIANT 1: WRAPPED 2026 POSTER-STORY LOADING SCREEN (Entry into Wrapped)
  // ============================================================================
  if (isWrappedVariant) {
    const wrappedStyle = {
      '--wrapped-bg': activeWrappedPalette.bg,
      '--wrapped-fg': activeWrappedPalette.fg,
      '--wrapped-accent': activeWrappedPalette.accent,
      '--wrapped-accent-2': activeWrappedPalette.accent2,
      '--wrapped-shadow': activeWrappedPalette.shadow,
      '--wrapped-hero': activeWrappedPalette.hero,
      '--wrapped-tile-1': activeWrappedPalette.tile1,
      '--wrapped-tile-2': activeWrappedPalette.tile2,
      '--wrapped-wipe': activeWrappedPalette.wipe,
    } as React.CSSProperties;

    return (
      <div
        ref={rootRef}
        style={wrappedStyle}
        className="portfolio-loader-root is-wrapped-poster-loader"
        role="status"
        aria-live="polite"
        aria-label={`2026 Career Wrapped Greeting: ${activeMessage.text}`}
        onClick={() => {
          triggerExitRef.current?.();
        }}
      >
        <div
          ref={underplaneRef}
          className="wrapped-loader-split-plane is-left"
          aria-hidden="true"
        />
        <div
          ref={accentplaneRef}
          className="wrapped-loader-split-plane is-right"
          aria-hidden="true"
        />

        <div ref={curtainRef} className="wrapped-loader-canvas">
          <div
            ref={wrappedRibbonTopRef}
            className="wrapped-loader-ribbon is-top"
            aria-hidden="true"
          />
          <div
            ref={wrappedRibbonBottomRef}
            className="wrapped-loader-ribbon is-bottom"
            aria-hidden="true"
          />
          <div
            ref={wrappedSculptRef}
            className="wrapped-loader-sculpt"
            aria-hidden="true"
          >
            <i />
            <i />
            <i />
          </div>

          <header ref={wrappedHeaderRef} className="wrapped-loader-header">
            <div className="wrapped-loader-brand">
              <picture className="inline-flex shrink-0">
                <source srcSet="/APPLOGOV4-96.webp" type="image/webp" />
                <img
                  src="/APPLOGOV4.png"
                  alt="AP"
                  width={32}
                  height={32}
                  decoding="async"
                  className="wrapped-loader-brand-logo-img"
                />
              </picture>
              <span className="wrapped-loader-brand-title">
                career wrapped-2026
              </span>
            </div>

            <div className="wrapped-loader-story-bar" aria-hidden="true">
              {Array.from({ length: WRAPPED_CHAPTER_COUNT }).map((_, idx) => {
                const isDone = idx < activeWrappedChapters;
                const swatch =
                  WRAPPED_CHAPTER_SWATCHES[idx % WRAPPED_CHAPTER_SWATCHES.length];
                return (
                  <span
                    key={idx}
                    className={`wrapped-loader-story-seg ${
                      isDone ? 'is-filled' : ''
                    }`}
                    style={
                      isDone
                        ? ({ '--seg-color': swatch } as React.CSSProperties)
                        : undefined
                    }
                  />
                );
              })}
            </div>

            <button
              type="button"
              aria-label="Skip intro and enter 2026 Wrapped"
              className="wrapped-loader-circle-skip"
              onClick={(e) => {
                e.stopPropagation();
                triggerExitRef.current?.();
              }}
            >
              →
            </button>
          </header>

          <main className="wrapped-loader-stage">
            <div ref={kickerRef} className="wrapped-loader-eyebrow">
              <span>00 / {activeMessage.kickerLabel}</span>
            </div>

            <div className="wrapped-loader-hero-cluster">
              <div
                ref={wrappedMedalLeftRef}
                className="wrapped-loader-medal is-left"
                aria-hidden="true"
              >
                <strong>13</strong>
                <small>CHAPTERS</small>
              </div>

              <div
                ref={wrappedHeroBlockRef}
                className="wrapped-loader-extruded-hero"
                aria-hidden="true"
              >
                ’26
              </div>

              <div
                ref={wrappedMedalRightRef}
                className="wrapped-loader-medal is-right"
                aria-hidden="true"
              >
                <strong>218</strong>
                <small>SOLVES · AI · IOT</small>
              </div>
            </div>

            <h1 ref={headlineRef} className="wrapped-loader-greeting">
              {tokenizedWords.map((token, idx) => (
                <span
                  key={`${token.word}-${idx}`}
                  className="portfolio-loader-word-mask"
                >
                  <span
                    className={`portfolio-loader-word ${
                      token.isAccent ? 'is-wrapped-sticker' : ''
                    }`}
                  >
                    {token.word}
                  </span>
                </span>
              ))}
            </h1>

            <div ref={wrappedBridgeRef} className="wrapped-loader-bridge">
              Abhradeep Pal · Annual Engineering, Credentials &amp; Impact
              Retrospective
            </div>
          </main>

          <footer ref={wrappedFooterRef} className="wrapped-loader-footer">
            <div className="wrapped-loader-dock">
              <span className="wrapped-loader-dock-swatches" aria-hidden="true">
                <i style={{ backgroundColor: activeWrappedPalette.accent }} />
                <i style={{ backgroundColor: activeWrappedPalette.accent2 }} />
                <i style={{ backgroundColor: activeWrappedPalette.hero }} />
              </span>
              <span className="wrapped-loader-dock-phase">
                {wrappedPhaseLabel}
              </span>
              <span className="wrapped-loader-dock-pct">{displayPercent}%</span>
            </div>
          </footer>
        </div>
      </div>
    );
  }

  // ============================================================================
  // VARIANT 2 & 3: SIMPLE MINIMAL PORTFOLIO & WRAPPED OUTRO LOADING SCREEN
  // Centered branding, thin progress bar, and one elegant masked greeting below
  // ============================================================================
  return (
    <div
      ref={rootRef}
      className="portfolio-loader-root"
      role="status"
      aria-live="polite"
      aria-label={
        isWrappedClosingVariant
          ? `Returning to portfolio: ${closingGreeting.text}`
          : `Welcome: ${activeMessage.text}`
      }
      onClick={() => {
        triggerExitRef.current?.();
      }}
    >
      <div
        ref={underplaneRef}
        className="portfolio-loader-underplane"
        aria-hidden="true"
      />

      <div ref={curtainRef} className="portfolio-loader-minimal-curtain">
        <div className="portfolio-loader-minimal-center">
          {/* 1. Centered Branding with Original Uploaded AP Logo inside Optical Liquid-Glass Bezel */}
          <div ref={minimalBrandRef} className="portfolio-loader-minimal-brand">
            <span className="portfolio-loader-glass-emblem">
              <picture className="inline-flex shrink-0">
                <source srcSet="/APPLOGOV4-96.webp" type="image/webp" />
                <img
                  src="/APPLOGOV4.png"
                  alt="AP"
                  width={32}
                  height={32}
                  decoding="async"
                  className="portfolio-loader-minimal-logo-img"
                />
              </picture>
            </span>
            <span className="portfolio-loader-minimal-name">
              {isWrappedClosingVariant
                ? '2026 Wrapped · Returning to Portfolio'
                : 'Abhradeep Pal'}
            </span>
          </div>

          {/* 2. Thin Progress Bar */}
          <div
            ref={minimalBarWrapRef}
            className="portfolio-loader-minimal-track"
            aria-hidden="true"
          >
            <div
              className={`portfolio-loader-minimal-fill ${
                !isWrappedClosingVariant && isIndeterminate
                  ? 'is-indeterminate'
                  : ''
              }`}
              style={
                !isWrappedClosingVariant && isIndeterminate
                  ? undefined
                  : { transform: `scaleX(${clampedScale.toFixed(3)})` }
              }
            />
          </div>

          {/* 3. One Elegant Greeting Underneath (Masked, Zero Layout Shift) */}
          <div className="portfolio-loader-minimal-greeting-mask">
            <p
              ref={minimalGreetingInnerRef}
              className="portfolio-loader-minimal-greeting"
            >
              {tokenizedWords.map((token, idx) => (
                <React.Fragment key={`${token.word}-${idx}`}>
                  {idx > 0 ? ' ' : ''}
                  <span
                    className={
                      token.isAccent
                        ? 'portfolio-loader-minimal-accent'
                        : undefined
                    }
                  >
                    {token.word}
                  </span>
                </React.Fragment>
              ))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioLoader;
