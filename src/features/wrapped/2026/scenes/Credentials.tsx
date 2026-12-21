import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2 } from 'lucide-react';
import { WRAPPED_2026_DATA } from '../wrapped.data';
import { useWrappedAnimation } from '../hooks/useWrappedAnimation';

gsap.registerPlugin(ScrollTrigger);

export const Credentials: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { credentialsScene } = WRAPPED_2026_DATA;
  const cert = credentialsScene.primaryCertification;

  useWrappedAnimation(
    sectionRef,
    (mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.w-cred-monolith',
          { rotateY: -12, rotateX: 8, y: 36, opacity: 0 },
          {
            rotateY: 0,
            rotateX: 0,
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              toggleActions: 'play none none none',
              once: true
            }
          }
        );

        gsap.fromTo(
          '.w-cred-milestone',
          { x: 28, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.w-cred-milestones-list',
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
      id="wrapped-scene-06"
      ref={sectionRef}
      className="relative min-h-screen w-theme-cream w-poster-grid-dark py-24 md:py-32 px-5 sm:px-10 lg:px-16 overflow-hidden"
      aria-labelledby="wrapped-credentials-heading"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Scene Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-14 border-b-2 border-[#171717]">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-[#2020B8] text-[#F4EDDB] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
              CHAPTER 06 · CREDENTIALS &amp; PROFESSIONAL DEVELOPMENT
            </span>
            <span className="w-font-mono text-xs font-bold uppercase text-[#171717]">
              VERIFIED EXAMINATION RECORD · MAY 19, 2026
            </span>
          </div>
          <span className="w-font-mono text-xs font-bold text-[#2020B8]">
            EXAMINATION: AZ-900 · SCORE: 742
          </span>
        </div>

        <div className="max-w-5xl mb-16">
          <h2
            id="wrapped-credentials-heading"
            className="w-font-display font-black text-[clamp(2.6rem,6vw,5.4rem)] text-[#171717] tracking-[-0.045em] leading-[0.93]"
          >
            Cloud Architecture Validation &amp;{' '}
            <span className="w-font-serif font-normal text-[#2020B8]">
              Community-Anchored Fieldwork.
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Dimensional Editorial Credential Object (AZ-900, May 19, 2026, Score 742) */}
          <div className="lg:col-span-7 w-perspective-stage">
            <div className="w-cred-monolith w-3d-plane w-3d-card-tilt bg-[#171717] text-[#F4EDDB] p-8 sm:p-10 border-t-8 border-[#2020B8]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 border-b border-[#F4EDDB]/20">
                <div>
                  <div className="w-font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#D9F94C]">
                    OFFICIAL CREDENTIAL RECORD · {cert.issuer.toUpperCase()}
                  </div>
                  <h3 className="w-font-display text-3xl sm:text-4xl font-black text-[#F4EDDB] mt-1">
                    {cert.title}
                  </h3>
                </div>

                {/* Authentic Microsoft 4-Quad Geometric Emblem */}
                <svg viewBox="0 0 44 44" className="w-12 h-12 shrink-0" aria-hidden="true">
                  <rect x="2" y="2" width="18" height="18" fill="#FF6937" />
                  <rect x="24" y="2" width="18" height="18" fill="#D9F94C" />
                  <rect x="2" y="24" width="18" height="18" fill="#2020B8" />
                  <rect x="24" y="24" width="18" height="18" fill="#F4EDDB" />
                </svg>
              </div>

              {/* Poster-Scale Typographic Achievement Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                <div className="border-l-4 border-[#D9F94C] pl-4">
                  <div className="w-font-mono text-[10px] uppercase text-[#F4EDDB]/70">
                    EXAMINATION CODE
                  </div>
                  <div className="w-font-display text-4xl font-black text-[#D9F94C] mt-1">
                    AZ-900
                  </div>
                </div>

                <div className="border-l-4 border-[#FF6937] pl-4">
                  <div className="w-font-mono text-[10px] uppercase text-[#F4EDDB]/70">
                    VERIFIED SCORE
                  </div>
                  <div className="w-font-display text-4xl font-black text-[#FF6937] mt-1">
                    {cert.score}
                  </div>
                </div>

                <div className="border-l-4 border-[#2020B8] pl-4">
                  <div className="w-font-mono text-[10px] uppercase text-[#F4EDDB]/70">
                    COMPLETION DATE
                  </div>
                  <div className="w-font-display text-2xl sm:text-3xl font-black text-[#F4EDDB] mt-1">
                    {cert.date}
                  </div>
                </div>
              </div>

              <div className="w-font-mono text-xs font-bold tracking-[0.18em] uppercase text-[#D9F94C] mb-4">
                VALIDATED COMPETENCY DOMAINS
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {cert.verifiedDomains.map((dom) => (
                  <div
                    key={dom}
                    className="p-3.5 bg-[#222222] border-l-2 border-[#D9F94C] flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#D9F94C] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#F4EDDB]">{dom}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sequential Professional Development & Social Internship Milestones */}
          <div className="lg:col-span-5 w-cred-milestones-list divide-y-2 divide-[#171717] border-t-4 border-b-4 border-[#171717]">
            {credentialsScene.professionalDevelopment.map((item, idx) => (
              <article
                key={item.title}
                className="w-cred-milestone py-7"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-3 py-1 bg-[#171717] text-[#D9F94C] w-font-mono text-xs font-bold">
                    {item.period}
                  </span>
                  <span className="w-font-mono text-xs font-bold text-[#2020B8]">
                    0{idx + 1} · {item.category}
                  </span>
                </div>
                <h4 className="w-font-display text-2xl font-black text-[#171717] mb-2">
                  {item.title}
                </h4>
                <p className="text-xs sm:text-sm font-medium text-[#171717]/85 leading-relaxed">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
