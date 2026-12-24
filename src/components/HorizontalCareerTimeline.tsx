import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  computeNextCardSnapTarget,
  computeSequentialCardStep,
  findClosestCardIndex
} from '../utils/cardAutoScroll';
import { EDUCATION } from '../constants';

gsap.registerPlugin(ScrollTrigger);

export interface CareerTimelineMilestone {
  id: string;
  dateLabel: string;
  title: string;
  meta: string;
  summary: string;
}

export const CAREER_TIMELINE_MILESTONES: CareerTimelineMilestone[] = [
  {
    id: '2023-class-x',
    dateLabel: '2023 · Secondary',
    title: 'Class X — 89.14%',
    meta: `${EDUCATION[2].institution} · ${EDUCATION[2].location}`,
    summary: 'Secondary education at Vivekananda Siksha Niketan High School.'
  },
  {
    id: '2025-class-xii',
    dateLabel: '2025 · Higher Secondary',
    title: 'Class XII (88.4%) & 97.927 Percentile',
    meta: `${EDUCATION[1].institution} · ${EDUCATION[1].location}`,
    summary: 'Science distinction and 97.927 university entrance percentile.'
  },
  {
    id: '2025-cu-cse',
    dateLabel: '2025–2029 · B.E. CSE (AI & ML)',
    title: 'Chandigarh University · 8.135 CGPA',
    meta: `${EDUCATION[0].institution} · Sem 1 (8.05) · Sem 2 (8.22)`,
    summary: 'Core coursework in DSA, OOP, DBMS, and embedded systems.'
  },
  {
    id: '2025-embedded-iot',
    dateLabel: 'Late 2025 · Embedded & IoT',
    title: 'AquaSense, Smart Radar & Robot',
    meta: 'ESP32 · Arduino · Ubidots · Ultrasonic',
    summary: 'Water-level cloud telemetry, 180° radar sweep, and Arduino robotics.'
  },
  {
    id: '2026-zevrae-lead',
    dateLabel: 'Early 2026 · Operations',
    title: 'Team Zevrae · B2B Outreach',
    meta: 'About 5,000 T-shirts sold by team · B2C → B2B',
    summary: 'Transitioned from B2C to B2B, coordinating team outreach and bulk apparel orders.'
  },
  {
    id: '2026-ai-patent',
    dateLabel: '2026 · Vision, Cloud & Patent',
    title: 'EfficientNet-B3, Patent Filing & Azure',
    meta: '54,306 Images · Smart Wardrobe Filing · 20 Certs',
    summary: '38-class PlantVillage model, Smart Wardrobe patent filing, AI-900 & AZ-900.'
  },
  {
    id: '2027-2029-horizon',
    dateLabel: '2027–2029 · Next',
    title: 'Edge AI & Full-Stack Systems',
    meta: 'Quantization · Embedded C++ · Web',
    summary: 'Model quantization for microcontrollers and collaborative web software.'
  }
];

const AnimatedMilestoneCounter: React.FC<{
  target: number;
  decimals?: number;
  suffix?: string;
  trigger: boolean;
}> = ({ target, decimals = 0, suffix = '', trigger }) => {
  const [val, setVal] = useState<number>(0);

  useEffect(() => {
    if (!trigger) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setVal(target);
      return;
    }

    let rafId = 0;
    const duration = 1250;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setVal(target);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, trigger]);

  const formatted =
    decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString('en-IN');

  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
};

export const HorizontalCareerTimeline: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const lineFillRef = useRef<HTMLDivElement | null>(null);

  const [activeStep, setActiveStep] = useState<number>(0);
  const [scrollRatio, setScrollRatio] = useState<number>(0.18);
  const [countersActive, setCountersActive] = useState<boolean>(false);

  const autoScrollStateRef = useRef<{
    activeIdx: number;
    dir: 1 | -1;
    resumeAt: number;
    isInView: boolean;
    isHovered: boolean;
    isFocused: boolean;
    isInteracting: boolean;
    reachedEnd: boolean;
  }>({
    activeIdx: 0,
    dir: 1,
    resumeAt: 0,
    isInView: false,
    isHovered: false,
    isFocused: false,
    isInteracting: false,
    reachedEnd: false
  });

  const getTimelineCardOffsets = (track: HTMLDivElement): number[] => {
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.hz-timeline-item'));
    if (cards.length === 0) return [];
    const baseLeft = cards[0].offsetLeft;
    return cards.map((card) => card.offsetLeft - baseLeft);
  };

  const pauseAutoScrollBriefly = (delayMs = 3600) => {
    autoScrollStateRef.current.resumeAt = performance.now() + delayMs;
  };

  const handleTrackScroll = () => {
    const el = scrollTrackRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = Math.min(1, Math.max(0.14, el.scrollLeft / maxScroll));
    setScrollRatio(ratio);
  };

  const handleSelectCard = (idx: number) => {
    autoScrollStateRef.current.activeIdx = idx;
    autoScrollStateRef.current.reachedEnd = idx >= CAREER_TIMELINE_MILESTONES.length - 1;
    setActiveStep(idx);
    pauseAutoScrollBriefly(4200);
  };

  const scrollTimelineBy = (dir: -1 | 1) => {
    const el = scrollTrackRef.current;
    if (!el) return;
    pauseAutoScrollBriefly(4200);
    const s = autoScrollStateRef.current;
    s.dir = dir;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const offsets = getTimelineCardOffsets(el);
    if (offsets.length === 0) return;

    if (dir === 1) {
      const nextStep = computeSequentialCardStep(s.activeIdx, offsets, maxScroll);
      if (nextStep) {
        s.activeIdx = nextStep.nextIndex;
        s.reachedEnd = nextStep.isLast;
        setActiveStep(nextStep.nextIndex);
        el.scrollTo({ left: nextStep.targetScrollLeft, behavior: 'smooth' });
        return;
      }
      // Already on the last card; ensure track is scrolled all the way to maxScroll
      el.scrollTo({ left: maxScroll, behavior: 'smooth' });
      return;
    }

    // Backward arrow steps to previous card and allows auto-scroll to resume forward
    const prevIdx = Math.max(0, s.activeIdx - 1);
    const fallback = computeNextCardSnapTarget(el.scrollLeft, offsets, maxScroll, -1);
    const targetIdx = prevIdx < s.activeIdx ? prevIdx : (fallback?.targetIndex ?? 0);
    s.activeIdx = targetIdx;
    s.reachedEnd = false;
    setActiveStep(targetIdx);
    el.scrollTo({
      left: Math.min(maxScroll, Math.max(0, offsets[targetIdx] ?? 0)),
      behavior: 'smooth'
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollTimelineBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollTimelineBy(-1);
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setCountersActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCountersActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.22 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hz-timeline-item',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 82%',
            once: true
          }
        }
      );

      if (lineFillRef.current) {
        gsap.fromTo(
          lineFillRef.current,
          { scaleX: 0.08 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top 78%',
              end: 'bottom 45%',
              scrub: 0.6
            }
          }
        );
      }
    }, container);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const track = scrollTrackRef.current;
    if (!track || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    const s = autoScrollStateRef.current;
    const CARD_DWELL_MS = 2600;

    const stepToNextCard = () => {
      if (
        reducedMotion ||
        document.hidden ||
        !s.isInView ||
        s.isHovered ||
        s.isFocused ||
        s.isInteracting ||
        s.reachedEnd ||
        performance.now() < s.resumeAt
      ) {
        return;
      }

      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll <= 4) return;

      const offsets = getTimelineCardOffsets(track);
      if (offsets.length === 0) return;

      const step = computeSequentialCardStep(s.activeIdx, offsets, maxScroll);
      if (!step) {
        s.reachedEnd = true;
        return;
      }

      s.activeIdx = step.nextIndex;
      s.reachedEnd = step.isLast;
      setActiveStep(step.nextIndex);
      track.scrollTo({ left: step.targetScrollLeft, behavior: 'smooth' });
    };

    const intervalId = window.setInterval(stepToNextCard, CARD_DWELL_MS);

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              s.isInView = entry.isIntersecting;
              if (entry.isIntersecting && !s.reachedEnd) {
                const offsets = getTimelineCardOffsets(track);
                if (offsets.length > 0 && track.scrollLeft > 4 && s.activeIdx === 0) {
                  const idx = findClosestCardIndex(track.scrollLeft, offsets);
                  s.activeIdx = idx;
                  setActiveStep(idx);
                }
              }
            },
            { threshold: 0.15 }
          )
        : null;

    if (observer) {
      observer.observe(track);
    } else {
      s.isInView = true;
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        s.isHovered = true;
      }
    };

    const handlePointerLeave = () => {
      s.isHovered = false;
      s.resumeAt = Math.max(s.resumeAt, performance.now() + 1400);
    };

    const handlePointerDown = () => {
      s.isInteracting = true;
    };

    const handlePointerEnd = () => {
      if (!s.isInteracting) return;
      s.isInteracting = false;
      pauseAutoScrollBriefly(3600);
    };

    const handleWheel = () => {
      pauseAutoScrollBriefly(3600);
    };

    const handleFocusIn = () => {
      s.isFocused = true;
    };

    const handleFocusOut = (e: FocusEvent) => {
      if (!track.contains(e.relatedTarget as Node | null)) {
        s.isFocused = false;
        s.resumeAt = Math.max(s.resumeAt, performance.now() + 1800);
      }
    };

    motionQuery.addEventListener?.('change', handleMotionChange);
    track.addEventListener('pointerenter', handlePointerEnter);
    track.addEventListener('pointerleave', handlePointerLeave);
    track.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd, { passive: true });
    window.addEventListener('pointercancel', handlePointerEnd, { passive: true });
    track.addEventListener('touchstart', handlePointerDown, { passive: true });
    track.addEventListener('touchend', handlePointerEnd, { passive: true });
    track.addEventListener('touchcancel', handlePointerEnd, { passive: true });
    track.addEventListener('wheel', handleWheel, { passive: true });
    track.addEventListener('focusin', handleFocusIn);
    track.addEventListener('focusout', handleFocusOut);

    return () => {
      window.clearInterval(intervalId);
      observer?.disconnect();
      motionQuery.removeEventListener?.('change', handleMotionChange);
      track.removeEventListener('pointerenter', handlePointerEnter);
      track.removeEventListener('pointerleave', handlePointerLeave);
      track.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
      track.removeEventListener('touchstart', handlePointerDown);
      track.removeEventListener('touchend', handlePointerEnd);
      track.removeEventListener('touchcancel', handlePointerEnd);
      track.removeEventListener('wheel', handleWheel);
      track.removeEventListener('focusin', handleFocusIn);
      track.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  return (
    <div id="education" ref={containerRef} className="hz-timeline-section">
      <div className="journey-head">
        <div>
          <div className="eyebrow">
            <span className="rule" />
            <span>2023 — 2029</span>
          </div>
          <h2 className="subdisplay">
            The path <em>so far.</em>
          </h2>
        </div>

        <div className="hz-nav-arrows">
          <button
            type="button"
            onClick={() => scrollTimelineBy(-1)}
            className="hz-arrow-btn is-dark"
            aria-label="Scroll timeline left"
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => scrollTimelineBy(1)}
            className="hz-arrow-btn is-dark"
            aria-label="Scroll timeline right"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Horizontal Connected Timeline Track */}
      <div
        ref={scrollTrackRef}
        onScroll={handleTrackScroll}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Career and education timeline"
        className="hz-timeline-scroll"
      >
        <div className="hz-timeline-rail-wrap">
          <div className="hz-timeline-line-bg" aria-hidden="true">
            <div
              ref={lineFillRef}
              className="hz-timeline-line-fill"
              style={{
                transform: `scaleX(${Math.max(
                  scrollRatio,
                  (activeStep + 1) / CAREER_TIMELINE_MILESTONES.length
                )})`
              }}
            />
          </div>

          <div className="hz-timeline-nodes">
            {CAREER_TIMELINE_MILESTONES.map((item, idx) => {
              const isActive = idx === activeStep;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectCard(idx)}
                  onMouseEnter={() => {
                    autoScrollStateRef.current.activeIdx = idx;
                    autoScrollStateRef.current.reachedEnd =
                      idx >= CAREER_TIMELINE_MILESTONES.length - 1;
                    setActiveStep(idx);
                  }}
                  className={`hz-timeline-item ${isActive ? 'is-active' : ''}`}
                >
                  <div className="hz-timeline-connector">
                    <span className="hz-timeline-dot" />
                    <span className="hz-timeline-date">{item.dateLabel}</span>
                  </div>

                  <div className="hz-timeline-card liquid-glass-card">
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Unboxed Editorial KPI Strip */}
      <div className="mt-10 pt-8 border-t border-[#2e2a24] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        <div>
          <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#f3eee5]">
            <AnimatedMilestoneCounter target={5000} trigger={countersActive} />
          </div>
          <div className="text-sm font-semibold text-[#f3eee5] mt-1">
            Team Zevrae · B2B Outreach
          </div>
          <div className="text-xs text-[#9e978b] mt-0.5">
            Approx. T-shirts sold by team
          </div>
        </div>

        <div className="sm:border-l sm:border-[#2e2a24] sm:pl-6">
          <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#ff6746]">
            <AnimatedMilestoneCounter target={8.135} decimals={3} trigger={countersActive} />
          </div>
          <div className="text-sm font-semibold text-[#f3eee5] mt-1">
            CGPA / 10
          </div>
          <div className="text-xs text-[#9e978b] mt-0.5">
            Chandigarh University · AI &amp; ML
          </div>
        </div>

        <div className="lg:border-l lg:border-[#2e2a24] lg:pl-6">
          <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#f3eee5]">
            <AnimatedMilestoneCounter
              target={97.927}
              decimals={3}
              suffix="%"
              trigger={countersActive}
            />
          </div>
          <div className="text-sm font-semibold text-[#f3eee5] mt-1">
            Entrance Percentile
          </div>
          <div className="text-xs text-[#9e978b] mt-0.5">
            Engineering entrance merit
          </div>
        </div>

        <div className="sm:border-l sm:border-[#2e2a24] sm:pl-6">
          <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#f3eee5]">
            <AnimatedMilestoneCounter
              target={88.4}
              decimals={1}
              suffix="%"
              trigger={countersActive}
            />
            <span className="text-[#7e776b] font-normal mx-1.5">/</span>
            <AnimatedMilestoneCounter
              target={89.14}
              decimals={2}
              suffix="%"
              trigger={countersActive}
            />
          </div>
          <div className="text-sm font-semibold text-[#f3eee5] mt-1">
            Class XII / Class X
          </div>
          <div className="text-xs text-[#9e978b] mt-0.5">
            Vivekananda Siksha Niketan · WB
          </div>
        </div>
      </div>
    </div>
  );
};
