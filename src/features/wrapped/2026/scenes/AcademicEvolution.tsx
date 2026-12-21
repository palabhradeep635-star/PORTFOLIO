import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WRAPPED_2026_DATA } from '../wrapped.data';
import { useWrappedAnimation } from '../hooks/useWrappedAnimation';

gsap.registerPlugin(ScrollTrigger);

export const AcademicEvolution: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { academicEvolution } = WRAPPED_2026_DATA;

  useWrappedAnimation(
    sectionRef,
    (mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const planes = gsap.utils.toArray<HTMLElement>('.w-acad-semester-plane');
        planes.forEach((plane) => {
          const bigNum = plane.querySelector('.w-acad-big-num');
          const subjects = plane.querySelectorAll('.w-acad-subject-chip');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: plane,
              start: 'top 82%',
              toggleActions: 'play none none none',
              once: true
            }
          });

          tl.fromTo(
            plane,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }
          );

          if (bigNum) {
            tl.fromTo(
              bigNum,
              { x: -30, opacity: 0 },
              { x: 0, opacity: 1, duration: 0.65, ease: 'power4.out' },
              '-=0.5'
            );
          }

          if (subjects.length > 0) {
            tl.fromTo(
              subjects,
              { y: 16, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power2.out' },
              '-=0.4'
            );
          }
        });
      });
    },
    []
  );

  return (
    <section
      id="wrapped-scene-03"
      ref={sectionRef}
      className="relative min-h-screen w-theme-cream w-poster-grid-dark py-24 md:py-32 px-5 sm:px-10 lg:px-16 overflow-hidden"
      aria-labelledby="wrapped-academics-heading"
    >
      {/* Diagonal Motion Vector Divider Top */}
      <svg
        viewBox="0 0 1440 120"
        className="pointer-events-none absolute top-0 left-0 w-full h-16 sm:h-24"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon points="0,0 1440,0 1440,35 0,120" fill="#171717" />
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto pt-6">
        {/* Scene Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-12 border-b-2 border-[#171717]">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-[#2020B8] text-[#F4EDDB] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
              CHAPTER 03 · ACADEMIC EVOLUTION
            </span>
            <span className="w-font-mono text-xs font-bold tracking-[0.14em] uppercase text-[#171717]">
              {academicEvolution.university} · {academicEvolution.programme}
            </span>
          </div>

          <div className="px-4 py-1.5 bg-[#171717] text-[#D9F94C] w-font-mono text-xs font-bold tracking-[0.16em] uppercase">
            VERIFIED CUMULATIVE CGPA (SEM 1–2): {academicEvolution.verifiedCumulativeCgpa}
          </div>
        </div>

        {/* Poster Title Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-20">
          <div className="lg:col-span-8">
            <h2
              id="wrapped-academics-heading"
              className="w-font-display font-black text-[clamp(2.6rem,6vw,5.4rem)] text-[#171717] tracking-[-0.045em] leading-[0.93]"
            >
              Three Spatially Connected Semesters —{' '}
              <span className="w-font-serif font-normal text-[#2020B8]">
                Foundations to Core Computer Science.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="w-font-mono text-xs font-semibold text-[#171717]/85 leading-relaxed border-l-4 border-[#FF6937] pl-4">
              {academicEvolution.cgpaCaption}
            </p>
          </div>
        </div>

        {/* Three Open Poster SemesterChapters (Zero Boxed Report Cards) */}
        <div className="w-acad-environments divide-y-4 divide-[#171717] border-t-4 border-b-4 border-[#171717]">
          {academicEvolution.semesters.map((sem) => {
            const isSem3 = sem.semester === '03';

            return (
              <article
                key={sem.semester}
                className="w-acad-semester-plane py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
              >
                {/* Oversized Sculptural Semester Number & SGPA Plinth */}
                <div className="lg:col-span-4 flex flex-col justify-between">
                  <div>
                    <span className="inline-block px-3 py-1 bg-[#171717] text-[#D9F94C] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
                      {sem.label} · {sem.period}
                    </span>
                    <div className="w-acad-big-num w-font-display font-black text-[clamp(5.5rem,12vw,10rem)] tracking-[-0.06em] leading-[0.85] w-extruded-num-cobalt mt-3 select-none">
                      {sem.semester}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t-2 border-[#171717]/25">
                    <div className="w-font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#171717]/70">
                      VERIFIED ACADEMIC STANDING
                    </div>
                    <div
                      className={`w-font-display text-3xl sm:text-4xl font-black mt-1 ${
                        isSem3 ? 'text-[#FF6937]' : 'text-[#2020B8]'
                      }`}
                    >
                      {sem.sgpaDisplay}
                    </div>
                    <div className="w-font-mono text-xs font-semibold text-[#171717]/80 mt-1">
                      {sem.sgpaStatus}
                    </div>
                  </div>
                </div>

                {/* Editorial Semester Narrative & Kinetic Curriculum Flow */}
                <div className="lg:col-span-8 space-y-8">
                  <p className="w-font-display text-2xl sm:text-3xl font-black text-[#171717] leading-tight">
                    {sem.summary}
                  </p>

                  <div>
                    <div className="w-font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#2020B8] mb-4">
                      CURRICULUM &amp; SYSTEMS COMPETENCY PROGRESSION
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {sem.subjects.map((subj, sIdx) => (
                        <div
                          key={subj}
                          className={`w-acad-subject-chip px-4 py-3 flex items-center gap-3 ${
                            isSem3
                              ? 'bg-[#171717] text-[#F4EDDB] border-l-4 border-[#D9F94C]'
                              : 'bg-[#2020B8] text-[#F4EDDB] border-l-4 border-[#FF6937]'
                          }`}
                        >
                          <span className="w-font-mono text-xs font-bold text-[#D9F94C]">
                            0{sIdx + 1}
                          </span>
                          <span className="w-font-display text-sm sm:text-base font-bold">
                            {subj}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
