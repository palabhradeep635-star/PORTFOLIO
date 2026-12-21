import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FileText, ShieldCheck } from 'lucide-react';
import { WRAPPED_2026_DATA } from '../wrapped.data';
import { useWrappedAnimation } from '../hooks/useWrappedAnimation';

gsap.registerPlugin(ScrollTrigger);

export const Innovation: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { innovationScene } = WRAPPED_2026_DATA;

  useWrappedAnimation(
    sectionRef,
    (mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.w-innov-sheet',
          { y: 36, rotateX: 8, opacity: 0 },
          {
            y: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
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
      id="wrapped-scene-05"
      ref={sectionRef}
      className="relative min-h-screen w-theme-vermilion w-poster-grid-dark py-24 md:py-32 px-5 sm:px-10 lg:px-16 overflow-hidden"
      aria-labelledby="wrapped-innovation-heading"
    >
      {/* Background Sculptural Patent Seal SVG */}
      <svg
        viewBox="0 0 800 800"
        className="pointer-events-none absolute -right-32 -bottom-32 w-[520px] h-[520px] opacity-20"
        aria-hidden="true"
      >
        <circle cx="400" cy="400" r="320" fill="none" stroke="#171717" strokeWidth="18" strokeDasharray="24 16" />
        <circle cx="400" cy="400" r="220" fill="none" stroke="#F4EDDB" strokeWidth="6" />
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Scene Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-14 border-b-2 border-[#171717]">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-[#171717] text-[#D9F94C] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
              CHAPTER 05 · INNOVATION &amp; IP MILESTONE
            </span>
            <span className="w-font-mono text-xs font-bold tracking-[0.15em] uppercase text-[#171717]">
              {innovationScene.statusBadge}
            </span>
          </div>
          <span className="w-font-mono text-xs font-bold text-[#171717]">
            SEMESTER 3 (2026) ARCHIVE RECORD
          </span>
        </div>

        {/* Oversized Editorial Poster Headline */}
        <div className="max-w-5xl mb-16">
          <h2
            id="wrapped-innovation-heading"
            className="w-font-display font-black text-[clamp(2.8rem,6.5vw,6rem)] text-[#171717] tracking-[-0.045em] leading-[0.91] mb-4"
          >
            {innovationScene.projectTitle} —{' '}
            <span className="w-font-serif font-normal text-[#F4EDDB]">
              {innovationScene.chapterSubtitle}
            </span>
          </h2>
        </div>

        {/* Open Sculptural Problem -> Solution Contrast + 4-Phase Specification Flow */}
        <div className="w-perspective-stage grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Problem vs. Proposed Solution Poster Plinths */}
          <div className="lg:col-span-6 space-y-8">
            <div className="w-innov-sheet w-3d-plane p-8 bg-[#F4EDDB] text-[#171717] border-l-8 border-[#2020B8]">
              <div className="w-font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#2020B8] mb-3">
                01 · THE DOMESTIC ENGINEERING PROBLEM
              </div>
              <p className="w-font-display text-xl sm:text-2xl font-black leading-snug">
                {innovationScene.engineeringProblem}
              </p>
            </div>

            <div className="w-innov-sheet w-3d-plane p-8 bg-[#171717] text-[#F4EDDB] border-l-8 border-[#D9F94C]">
              <div className="w-font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#D9F94C] mb-3">
                02 · THE MICROCONTROLLER &amp; RFID ARCHITECTURE
              </div>
              <p className="w-font-display text-xl sm:text-2xl font-black leading-snug">
                {innovationScene.proposedSolution}
              </p>
            </div>
          </div>

          {/* 4-Stage Innovation Specification Stream */}
          <div className="lg:col-span-6 w-innov-sheet w-3d-plane p-8 sm:p-10 bg-[#171717]/95 text-[#F4EDDB] border-t-8 border-[#2020B8]">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#F4EDDB]/20">
              <span className="inline-flex items-center gap-2 w-font-mono text-xs font-bold text-[#D9F94C]">
                <FileText className="w-4 h-4" />
                <span>INNOVATION WORKFLOW &amp; SPECIFICATION</span>
              </span>
              <span className="w-font-mono text-xs text-[#FF6937] font-bold">
                APPLICATION FILED (2026)
              </span>
            </div>

            <div className="divide-y divide-[#F4EDDB]/15">
              {innovationScene.innovationProcess.map((proc) => (
                <div key={proc.step} className="py-4 first:pt-0 last:pb-0">
                  <div className="w-font-mono text-[11px] font-bold tracking-[0.18em] text-[#D9F94C]">
                    {proc.step}
                  </div>
                  <div className="w-font-display text-lg font-black text-[#F4EDDB] mt-0.5">
                    {proc.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[#F4EDDB]/80 mt-1 leading-relaxed">
                    {proc.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[#F4EDDB]/20 flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#D9F94C] shrink-0 mt-0.5" />
              <p className="w-font-mono text-[11px] text-[#F4EDDB]/85 leading-relaxed">
                {innovationScene.legalDisclaimer}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
