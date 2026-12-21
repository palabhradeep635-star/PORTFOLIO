import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WRAPPED_2026_DATA, ToolkitItemRecord } from '../wrapped.data';
import { useWrappedAnimation } from '../hooks/useWrappedAnimation';

gsap.registerPlugin(ScrollTrigger, Flip);

export const Toolkit: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const compositionRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<'poster' | 'categories'>('poster');
  const [hoveredItem, setHoveredItem] = useState<ToolkitItemRecord | null>(
    WRAPPED_2026_DATA.toolkitScene.items[0]
  );

  const { items } = WRAPPED_2026_DATA.toolkitScene;

  const handleToggleMode = (nextMode: 'poster' | 'categories') => {
    if (nextMode === viewMode) return;
    const state = compositionRef.current
      ? Flip.getState(compositionRef.current.querySelectorAll('.w-toolkit-word'))
      : null;

    setViewMode(nextMode);

    if (state) {
      requestAnimationFrame(() => {
        Flip.from(state, {
          duration: 0.55,
          ease: 'power3.out',
          stagger: 0.02,
          simple: true
        });
      });
    }
  };

  useWrappedAnimation(
    sectionRef,
    (mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.w-toolkit-word',
          { y: 28, rotateX: -20, opacity: 0 },
          {
            y: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.04,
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

  const categories: ToolkitItemRecord['category'][] = [
    'Languages & Core CS',
    'AI & Computer Vision',
    'Full-Stack & Databases',
    'Embedded, Cloud & Tooling'
  ];

  return (
    <section
      id="wrapped-scene-08"
      ref={sectionRef}
      className="relative min-h-screen w-theme-cobalt w-poster-grid-bg py-24 md:py-32 px-5 sm:px-10 lg:px-16 overflow-hidden"
      aria-labelledby="wrapped-toolkit-heading"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Scene Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-14 border-b border-[#F4EDDB]/30">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-[#D9F94C] text-[#171717] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
              CHAPTER 08 · SCULPTURAL TECHNICAL TOOLKIT
            </span>
            <span className="w-font-mono text-xs tracking-[0.15em] uppercase text-[#F4EDDB]">
              PROJECT-LINKED TECHNOLOGIES (ZERO ARBITRARY PERCENTAGES)
            </span>
          </div>

          {/* Spatial Composition Mode Switcher (GSAP Flip) */}
          <div className="inline-flex border-2 border-[#F4EDDB] bg-[#171717]">
            <button
              type="button"
              onClick={() => handleToggleMode('poster')}
              className={`px-4 py-1.5 w-font-mono text-xs font-bold uppercase cursor-pointer ${
                viewMode === 'poster'
                  ? 'bg-[#D9F94C] text-[#171717]'
                  : 'text-[#F4EDDB] hover:text-[#D9F94C]'
              }`}
            >
              3D KINETIC POSTER
            </button>
            <button
              type="button"
              onClick={() => handleToggleMode('categories')}
              className={`px-4 py-1.5 w-font-mono text-xs font-bold uppercase cursor-pointer ${
                viewMode === 'categories'
                  ? 'bg-[#D9F94C] text-[#171717]'
                  : 'text-[#F4EDDB] hover:text-[#D9F94C]'
              }`}
            >
              ORGANIZED DOMAINS
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
          <div className="lg:col-span-7">
            <h2
              id="wrapped-toolkit-heading"
              className="w-font-display font-black text-[clamp(2.6rem,6vw,5.4rem)] text-[#F4EDDB] tracking-[-0.045em] leading-[0.93]"
            >
              Technologies Arranged by{' '}
              <span className="w-font-serif font-normal text-[#D9F94C]">
                Verified Engineering Utility.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end w-font-mono text-xs">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#171717] text-[#D9F94C] border-l-4 border-[#D9F94C]">
              PRACTICAL PROJECT EXPERIENCE
            </span>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#171717] text-[#FF6937] border-l-4 border-[#FF6937]">
              EXPLORING &amp; ADVANCING
            </span>
          </div>
        </div>

        {/* Open Sculptural Typographic Poster Wall (Zero Rectangular Box Container) */}
        <div ref={compositionRef} className="w-perspective-stage mb-12">
          {viewMode === 'poster' ? (
            <div className="py-6 flex flex-wrap items-baseline justify-start gap-3 sm:gap-5">
              {items.map((tech) => {
                const isPractical = tech.tier === 'Practical Project Experience';
                const isActive = hoveredItem?.name === tech.name;
                const sizeClass =
                  tech.planeDepth === 1
                    ? 'text-3xl sm:text-5xl lg:text-6xl font-black px-5 py-3'
                    : tech.planeDepth === 2
                    ? 'text-xl sm:text-3xl lg:text-4xl font-bold px-4 py-2.5'
                    : 'text-base sm:text-2xl font-semibold px-3.5 py-2';

                return (
                  <button
                    key={tech.name}
                    type="button"
                    onMouseEnter={() => setHoveredItem(tech)}
                    onClick={() => setHoveredItem(tech)}
                    style={{
                      transform: `translateZ(${(4 - tech.planeDepth) * 12}px)`
                    }}
                    className={`w-toolkit-word w-3d-plane w-font-display tracking-tight transition-all cursor-pointer ${sizeClass} ${
                      isActive
                        ? 'bg-[#D9F94C] text-[#171717] -rotate-1 scale-105'
                        : isPractical
                        ? 'bg-[#171717]/90 text-[#F4EDDB] border-b-4 border-[#D9F94C] hover:bg-[#D9F94C] hover:text-[#171717]'
                        : 'bg-[#171717]/75 text-[#FF6937] border-b-4 border-dashed border-[#FF6937]'
                    }`}
                  >
                    <span>{tech.name}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t-2 border-[#F4EDDB]/30 pt-8">
              {categories.map((cat) => (
                <div
                  key={cat}
                  className="border-l-4 border-[#D9F94C] pl-6 space-y-4"
                >
                  <div className="w-font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#D9F94C]">
                    {cat}
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {items
                      .filter((i) => i.category === cat)
                      .map((tech) => {
                        const isPractical = tech.tier === 'Practical Project Experience';
                        return (
                          <button
                            key={tech.name}
                            type="button"
                            onMouseEnter={() => setHoveredItem(tech)}
                            onClick={() => setHoveredItem(tech)}
                            className={`w-toolkit-word px-4 py-2 w-font-display text-base sm:text-lg font-bold cursor-pointer ${
                              isPractical
                                ? 'bg-[#171717] text-[#F4EDDB] border-b-2 border-[#D9F94C]'
                                : 'bg-[#171717]/70 text-[#FF6937] border-b-2 border-dashed border-[#FF6937]'
                            }`}
                          >
                            {tech.name}
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Project-Linked Technology Plinth */}
        {hoveredItem && (
          <div className="p-7 sm:p-9 bg-[#F4EDDB] text-[#171717] border-l-8 border-[#FF6937] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                <span className="px-3 py-0.5 bg-[#171717] text-[#D9F94C] w-font-mono text-xs font-bold uppercase">
                  {hoveredItem.tier}
                </span>
                <span className="w-font-mono text-xs font-bold text-[#2020B8]">
                  {hoveredItem.category}
                </span>
              </div>
              <h3 className="w-font-display text-3xl sm:text-4xl font-black text-[#171717]">
                {hoveredItem.name}
              </h3>
            </div>

            <div className="md:max-w-xl border-l-4 border-[#2020B8] pl-5">
              <div className="w-font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#171717]/70">
                VERIFIED PROJECT &amp; COURSEWORK APPLICATION
              </div>
              <p className="text-sm sm:text-base font-bold text-[#171717] mt-1">
                {hoveredItem.linkedProjects}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
