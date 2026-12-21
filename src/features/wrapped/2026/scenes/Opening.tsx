import React, { useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { WRAPPED_2026_DATA } from '../wrapped.data';
import { useWrappedAnimation } from '../hooks/useWrappedAnimation';

interface OpeningProps {
  reducedMotion: boolean;
  onExploreNext: () => void;
}

export const Opening: React.FC<OpeningProps> = ({ onExploreNext }) => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useWrappedAnimation(
    sectionRef,
    (mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

        // 1. Individual year digits enter through masked poster typography
        tl.fromTo(
          '.w-open-digit',
          { yPercent: 118, rotateX: -40, opacity: 0 },
          {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.09
          },
          0.08
        )
          // 2. Studio Dumbar / Wrapped diagonal geometric vectors reveal behind typography
          .fromTo(
            '.w-open-geo',
            { scale: 0.65, opacity: 0, rotation: -14 },
            {
              scale: 1,
              opacity: 1,
              rotation: 0,
              duration: 0.95,
              stagger: 0.08,
              ease: 'power3.out'
            },
            0.2
          )
          // 3. Personal name appears through staggered line reveals
          .fromTo(
            '.w-open-name-line',
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.1,
              ease: 'power4.out'
            },
            0.38
          )
          // 4. Supporting editorial blocks emerge
          .fromTo(
            '.w-open-meta',
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: 'power3.out'
            },
            0.55
          );

        // 5. Scroll-driven poster transformation into Chapter 02
        gsap.to('.w-open-poster-core', {
          yPercent: -12,
          scale: 0.94,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5
          }
        });
      });
    },
    []
  );

  const { opening } = WRAPPED_2026_DATA;

  return (
    <section
      id="wrapped-scene-01"
      ref={sectionRef}
      className="relative min-h-screen w-theme-cobalt w-poster-grid-bg pt-20 pb-20 px-5 sm:px-10 lg:px-16 flex flex-col justify-between overflow-hidden"
      aria-labelledby="wrapped-opening-heading"
    >
      {/* Background Controlled Motion-Graphics Artwork (Studio Dumbar DEMO 2025 + Spotify Wrapped Diagonal Cuts) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 1440 900"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Vermilion Diagonal Architectural Beam */}
          <polygon
            className="w-open-geo"
            points="960,0 1440,0 1080,900 620,900"
            fill="#FF6937"
            fillOpacity="0.65"
          />
          {/* Acid Lime Orbital Ring */}
          <ellipse
            className="w-open-geo"
            cx="720"
            cy="390"
            rx="520"
            ry="190"
            transform="rotate(-14 720 390)"
            fill="none"
            stroke="#D9F94C"
            strokeWidth="3"
            strokeOpacity="0.7"
          />
          {/* Ink Counterweight Disc */}
          <circle
            className="w-open-geo"
            cx="1180"
            cy="220"
            r="165"
            fill="#171717"
            fillOpacity="0.78"
          />
        </svg>
      </div>

      {/* Top Kinetic Campaign Ribbon */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex flex-wrap items-center justify-between gap-4 border-b border-[#F4EDDB]/30 pb-4">
        <div className="w-open-meta flex items-center gap-3">
          <span className="px-3 py-1 bg-[#D9F94C] text-[#171717] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
            CHAPTER 01 · THE OPENING
          </span>
          <span className="w-font-mono text-xs tracking-[0.16em] uppercase text-[#F4EDDB]">
            LIMITED EDITION ANNUAL CAREER DOCUMENTARY
          </span>
        </div>
        <div className="w-open-meta w-font-mono text-xs tracking-[0.18em] uppercase text-[#D9F94C]">
          ASIA/KOLKATA · EDITION 2026
        </div>
      </div>

      {/* Monumental Centerpiece: Open Kinetic Poster Typography Framing the Live 3D Sculpture */}
      <div className="w-open-poster-core relative z-10 max-w-[1440px] w-full mx-auto my-auto py-8">
        {/* Open 3D Stage Viewport Window (allows the persistent WebGL 2026 sculpture & DEMO ribbon knot to command center stage) */}
        <div className="h-[190px] sm:h-[240px] lg:h-[270px] flex items-end justify-between pointer-events-none">
          <span className="w-open-meta w-font-mono text-[11px] tracking-[0.22em] uppercase text-[#D9F94C] bg-[#171717]/80 px-3 py-1.5">
            LIVE 3D KINETIC SCULPTURE · MOVE POINTER TO PARALLAX
          </span>
          <span className="w-open-meta hidden sm:inline-block w-font-mono text-[11px] tracking-[0.2em] uppercase text-[#F4EDDB]/85 bg-[#171717]/80 px-3 py-1.5">
            CHANDIGARH UNIVERSITY · B.E. CSE (AI &amp; ML)
          </span>
        </div>

        {/* Poster-Scale Asymmetric Typography ("No Grid, No Rules" Poster Stack) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mt-4">
          <div className="lg:col-span-8">
            <div
              className="flex flex-wrap items-baseline gap-1 sm:gap-2 select-none mb-2"
              aria-label="2026 Career Wrapped"
            >
              {opening.yearDigits.map((digit, idx) => (
                <span key={idx} className="w-mask-line">
                  <span className="w-open-digit w-mask-inner w-font-display font-black text-[clamp(4.6rem,12.5vw,10.5rem)] leading-[0.84] tracking-[-0.06em] w-extruded-num-lime">
                    {digit}
                  </span>
                </span>
              ))}
              <span className="w-open-meta ml-2 sm:ml-4 px-4 py-1.5 bg-[#171717] text-[#D9F94C] w-font-display text-sm sm:text-xl font-black tracking-[0.18em] uppercase -rotate-2">
                CAREER WRAPPED
              </span>
            </div>

            <h1
              id="wrapped-opening-heading"
              className="w-font-display font-black uppercase tracking-[-0.045em] text-[#F4EDDB] text-[clamp(2.6rem,6.2vw,5.8rem)] leading-[0.91]"
            >
              <span className="w-mask-line">
                <span className="w-open-name-line w-mask-inner">{opening.name}</span>
              </span>
              <span className="w-mask-line">
                <span className="w-open-name-line w-mask-inner w-font-serif font-normal normal-case text-[#D9F94C] text-[clamp(2rem,4.5vw,4rem)]">
                  {opening.tagline}
                </span>
              </span>
            </h1>
          </div>

          {/* Open Sculptural Manifesto Plinth (Zero Rectangular Card Box) */}
          <div className="lg:col-span-4">
            <div className="w-open-meta w-editorial-frame-light p-6 sm:p-7 backdrop-blur-[2px]">
              <div className="w-font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#D9F94C] mb-2">
                {opening.institution}
              </div>
              <div className="w-font-display text-base sm:text-lg font-bold text-[#F4EDDB] mb-3">
                {opening.degree}
              </div>
              <p className="text-sm text-[#F4EDDB]/90 leading-relaxed mb-6">
                {opening.prologueNarrative}
              </p>

              <button
                type="button"
                onClick={onExploreNext}
                className="w-full py-3.5 px-5 bg-[#D9F94C] hover:bg-[#e5ff70] text-[#171717] w-font-mono text-xs font-bold tracking-[0.18em] uppercase flex items-center justify-between transition-transform active:translate-y-0.5 cursor-pointer"
              >
                <span>CHAPTER 02 · PROGRESS IN NUMBERS</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Kinetic Typography Ribbon Divider (Spotify Wrapped / DEMO 2025 Moving Poster Stream) */}
      <div className="relative z-10 -mx-5 sm:-mx-10 lg:-mx-16 mt-6 py-2.5 bg-[#171717] border-y-2 border-[#D9F94C] overflow-hidden select-none">
        <div className="w-kinetic-ribbon-track w-font-display font-black text-xs sm:text-sm tracking-[0.22em] uppercase text-[#D9F94C]">
          <span className="px-6">ABHRADEEP PAL · 2026 CAREER WRAPPED</span>
          <span className="px-6 text-[#FF6937]">A YEAR IN THE MAKING</span>
          <span className="px-6">54,306 PLANTVILLAGE IMAGES · EFFICIENTNET-B3</span>
          <span className="px-6 text-[#F4EDDB]">216 COMBINED CODING SOLUTIONS (OCT 2026)</span>
          <span className="px-6 text-[#FF6937]">MICROSOFT AZURE AZ-900 · SCORE 742</span>
          <span className="px-6">SMART WARDROBE PATENT APPLICATION MILESTONE</span>
          <span className="px-6">ABHRADEEP PAL · 2026 CAREER WRAPPED</span>
          <span className="px-6 text-[#FF6937]">A YEAR IN THE MAKING</span>
          <span className="px-6">54,306 PLANTVILLAGE IMAGES · EFFICIENTNET-B3</span>
          <span className="px-6 text-[#F4EDDB]">216 COMBINED CODING SOLUTIONS (OCT 2026)</span>
          <span className="px-6 text-[#FF6937]">MICROSOFT AZURE AZ-900 · SCORE 742</span>
          <span className="px-6">SMART WARDROBE PATENT APPLICATION MILESTONE</span>
        </div>
      </div>
    </section>
  );
};
