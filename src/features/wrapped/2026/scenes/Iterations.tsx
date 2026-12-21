import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { WRAPPED_2026_DATA } from '../wrapped.data';
import { useWrappedAnimation } from '../hooks/useWrappedAnimation';

gsap.registerPlugin(ScrollTrigger);

export const Iterations: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { iterationsScene } = WRAPPED_2026_DATA;

  useWrappedAnimation(
    sectionRef,
    (mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Fragmented headline words reassembling into coherent alignment
        gsap.fromTo(
          '.w-iter-frag-word',
          {
            x: (i) => (i % 2 === 0 ? -46 : 46),
            y: (i) => (i % 2 === 0 ? -20 : 20),
            rotateZ: (i) => (i % 2 === 0 ? -7 : 7),
            opacity: 0
          },
          {
            x: 0,
            y: 0,
            rotateZ: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              once: true
            }
          }
        );

        gsap.fromTo(
          '.w-iter-card',
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.w-iter-grid',
              start: 'top 80%',
              toggleActions: 'play none none none',
              once: true
            }
          }
        );
      });
    },
    []
  );

  return (
    <section
      id="wrapped-scene-07"
      ref={sectionRef}
      className="relative min-h-screen w-theme-ink w-poster-grid-bg py-24 md:py-32 px-5 sm:px-10 lg:px-16 overflow-hidden"
      aria-labelledby="wrapped-iterations-heading"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Scene Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-14 border-b border-[#F4EDDB]/25">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-[#FF6937] text-[#171717] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
              CHAPTER 07 · CHALLENGES &amp; ITERATIONS
            </span>
            <span className="w-font-mono text-xs tracking-[0.15em] uppercase text-[#D9F94C]">
              DEBUGGING · ARCHITECTURAL REVISIONS · MODEL TUNING
            </span>
          </div>
          <span className="w-font-mono text-xs text-[#F4EDDB]/80">
            4 VERIFIED ENGINEERING PIVOTS
          </span>
        </div>

        {/* Fragmented Typography That Reassembles */}
        <div className="max-w-5xl mb-20">
          <h2
            id="wrapped-iterations-heading"
            className="w-font-display font-black text-[clamp(2.6rem,6vw,5.6rem)] text-[#F4EDDB] tracking-[-0.045em] leading-[0.94] flex flex-wrap gap-x-4 gap-y-2"
          >
            {['Every', 'Resilient', 'Architecture', 'Was', 'Forged', 'Through', 'Iteration.'].map(
              (word, idx) => (
                <span
                  key={word + idx}
                  className={`w-iter-frag-word inline-block ${
                    idx >= 5 ? 'text-[#D9F94C] w-font-serif font-normal' : ''
                  }`}
                >
                  {word}
                </span>
              )
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#F4EDDB]/85 mt-4 max-w-3xl">
            {iterationsScene.subtitle}
          </p>
        </div>

        {/* 4 Open Poster Before-and-After Technical Iteration Streams */}
        <div className="w-iter-grid divide-y-2 divide-[#F4EDDB]/25 border-y-2 border-[#F4EDDB]">
          {iterationsScene.items.map((item) => (
            <article
              key={item.index}
              className="w-iter-card py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Column: Revision Index & Title */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-[#2020B8] text-[#F4EDDB] w-font-mono text-xs font-bold">
                    {item.index}
                  </span>
                  <span className="w-font-mono text-xs font-bold text-[#D9F94C]">
                    {item.domain}
                  </span>
                </div>

                <h3 className="w-font-display text-2xl sm:text-3xl font-black text-[#F4EDDB] leading-tight">
                  {item.title}
                </h3>
              </div>

              {/* Middle Column: Constraint -> Architectural Revision */}
              <div className="lg:col-span-5 space-y-4">
                <div className="border-l-4 border-[#FF6937] pl-4">
                  <div className="w-font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF6937] mb-1">
                    INITIAL CONSTRAINT / BOTTLENECK
                  </div>
                  <p className="text-xs sm:text-sm text-[#F4EDDB]/85 leading-relaxed">
                    {item.beforeState}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-[#D9F94C] w-font-mono text-xs pl-4">
                  <ArrowRight className="w-4 h-4" />
                  <span>ARCHITECTURAL REVISION</span>
                </div>

                <div className="border-l-4 border-[#D9F94C] pl-4">
                  <div className="w-font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#D9F94C] mb-1">
                    ENGINEERED ITERATION
                  </div>
                  <p className="text-xs sm:text-sm text-[#F4EDDB] leading-relaxed">
                    {item.architecturalShift}
                  </p>
                </div>
              </div>

              {/* Right Column: Verified Takeaway */}
              <div className="lg:col-span-3 p-5 bg-[#171717]/85 border-t-4 border-[#D9F94C]">
                <span className="inline-block w-font-mono text-[10px] font-bold uppercase text-[#171717] bg-[#D9F94C] px-2.5 py-0.5 mb-2">
                  ENGINEERING TAKEAWAY
                </span>
                <p className="text-xs sm:text-sm font-medium text-[#F4EDDB]/90 leading-relaxed">
                  {item.verifiedLesson}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
