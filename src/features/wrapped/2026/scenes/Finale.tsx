import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw, Share2, Download, ArrowLeft, Check } from 'lucide-react';
import { WRAPPED_2026_DATA } from '../wrapped.data';
import { useWrappedAnimation } from '../hooks/useWrappedAnimation';

gsap.registerPlugin(ScrollTrigger);

interface FinaleProps {
  reducedMotion: boolean;
  morphProgress: number;
  onChangeMorphProgress: React.Dispatch<React.SetStateAction<number>>;
  onReplay: () => void;
  onShare: () => void;
  shareCopied: boolean;
  onSaveSummaryPoster: () => void;
  onExitToPortfolio: () => void;
}

export const Finale: React.FC<FinaleProps> = ({
  morphProgress,
  onChangeMorphProgress,
  onReplay,
  onShare,
  shareCopied,
  onSaveSummaryPoster,
  onExitToPortfolio
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { finaleScene } = WRAPPED_2026_DATA;

  useWrappedAnimation(
    sectionRef,
    (mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const proxy = { t: 0 };
        gsap.to(proxy, {
          t: 1,
          duration: 1.4,
          ease: 'power3.inOut',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
            toggleActions: 'play none none none',
            once: true
          },
          onUpdate: () => {
            onChangeMorphProgress(Number(proxy.t.toFixed(2)));
          }
        });

        gsap.fromTo(
          '.w-finale-line',
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.14,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: '.w-finale-statement',
              start: 'top 80%',
              toggleActions: 'play none none none',
              once: true
            }
          }
        );

        gsap.fromTo(
          '.w-finale-ambition',
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.w-finale-ambitions-grid',
              start: 'top 82%',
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
      id="wrapped-scene-09"
      ref={sectionRef}
      className="relative min-h-screen w-theme-ink w-poster-grid-bg py-24 md:py-32 px-5 sm:px-10 lg:px-16 overflow-hidden"
      aria-labelledby="wrapped-finale-heading"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Scene Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 border-b border-[#F4EDDB]/25">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-[#D9F94C] text-[#171717] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
              CHAPTER 09 · THE NEXT CHAPTER
            </span>
            <span className="w-font-mono text-xs tracking-[0.15em] uppercase text-[#FF6937]">
              2026 FOUNDATION → 2027 ITERATION
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeMorphProgress((p) => (p > 0.5 ? 0 : 1))}
              className="px-4 py-1.5 bg-[#2020B8] text-[#F4EDDB] border-l-4 border-[#D9F94C] w-font-mono text-xs font-bold uppercase cursor-pointer"
            >
              {morphProgress > 0.5 ? 'VIEW 2026 SCULPTURE' : 'MORPH TO 2027 SCULPTURE'}
            </button>
          </div>
        </div>

        {/* Open 3D Stage Window for the 2026 -> 2027 Sculptural Transformation */}
        <div className="h-[220px] sm:h-[290px] mb-10 flex items-end justify-between pointer-events-none">
          <span className="px-3.5 py-1.5 bg-[#171717]/85 text-[#D9F94C] w-font-mono text-xs font-bold tracking-[0.18em] uppercase">
            3D SCULPTURAL TRANSFORMATION · 2026 → 2027
          </span>
          <span className="hidden sm:inline-block px-3.5 py-1.5 bg-[#171717]/85 text-[#F4EDDB]/85 w-font-mono text-xs tracking-[0.16em] uppercase">
            CHAPTER 09 OF 09 · ANNUAL FINALE
          </span>
        </div>

        {/* Mandatory Closing Statement */}
        <div className="w-finale-statement max-w-5xl mb-20">
          <h2
            id="wrapped-finale-heading"
            className="w-font-display font-black text-[clamp(2.6rem,6.5vw,6.2rem)] tracking-[-0.045em] leading-[0.92] text-[#F4EDDB]"
          >
            <span className="w-mask-line">
              <span className="w-finale-line w-mask-inner">
                {finaleScene.closingStatementPart1}
              </span>
            </span>
            <span className="w-mask-line">
              <span className="w-finale-line w-mask-inner text-[#D9F94C] w-font-serif font-normal">
                {finaleScene.closingStatementPart2}
              </span>
            </span>
          </h2>
        </div>

        {/* 2027 Engineering Ambitions Open Poster Columns */}
        <div className="mb-20">
          <div className="w-font-mono text-xs font-bold tracking-[0.22em] uppercase text-[#FF6937] mb-6">
            2027 ENGINEERING HORIZON &amp; RESEARCH AMBITIONS
          </div>
          <div className="w-finale-ambitions-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10 border-t-2 border-[#F4EDDB]/30 pt-8">
            {finaleScene.ambitions2027.map((amb) => (
              <div
                key={amb.code}
                className="w-finale-ambition border-l-4 border-[#D9F94C] pl-5 space-y-2"
              >
                <div className="w-font-mono text-xs font-bold text-[#D9F94C]">
                  {amb.code}
                </div>
                <h3 className="w-font-display text-2xl font-black text-[#F4EDDB]">
                  {amb.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#F4EDDB]/85 leading-relaxed">
                  {amb.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Final Interaction Controls: Replay, Share, Save Career Summary, Back to Portfolio */}
        <div className="p-8 sm:p-10 w-editorial-frame-light">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="w-font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#D9F94C] mb-1">
                ABHRADEEP PAL · 2026 CAREER WRAPPED
              </div>
              <h3 className="w-font-display text-2xl sm:text-4xl font-black">
                Save, Share, or Replay the 2026 Documentary
              </h3>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onSaveSummaryPoster}
                className="px-5 py-3.5 bg-[#D9F94C] hover:bg-[#e5ff70] text-[#171717] w-font-mono text-xs font-bold tracking-[0.16em] uppercase inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>SAVE CAREER SUMMARY</span>
              </button>

              <button
                type="button"
                onClick={onShare}
                className="px-5 py-3.5 bg-[#FF6937] hover:bg-[#ff7e52] text-[#171717] w-font-mono text-xs font-bold tracking-[0.16em] uppercase inline-flex items-center gap-2 cursor-pointer"
              >
                {shareCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                <span>{shareCopied ? 'LINK COPIED' : 'SHARE WRAPPED'}</span>
              </button>

              <button
                type="button"
                onClick={onReplay}
                className="px-5 py-3.5 bg-[#171717] hover:bg-[#272727] text-[#F4EDDB] border-2 border-[#F4EDDB] w-font-mono text-xs font-bold tracking-[0.16em] uppercase inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>REPLAY WRAPPED</span>
              </button>

              <button
                type="button"
                onClick={onExitToPortfolio}
                className="px-5 py-3.5 bg-[#F4EDDB] hover:bg-white text-[#171717] w-font-mono text-xs font-bold tracking-[0.16em] uppercase inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>BACK TO PORTFOLIO</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
