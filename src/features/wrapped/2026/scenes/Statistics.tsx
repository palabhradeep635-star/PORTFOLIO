import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { WRAPPED_2026_DATA } from '../wrapped.data';
import { useWrappedAnimation } from '../hooks/useWrappedAnimation';

gsap.registerPlugin(ScrollTrigger);

interface StatisticsProps {
  reducedMotion: boolean;
  selectedPlatformIdx: number;
  onSelectPlatform: (idx: number) => void;
}

export const Statistics: React.FC<StatisticsProps> = ({
  selectedPlatformIdx,
  onSelectPlatform
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const combinedCounterRef = useRef<HTMLSpanElement | null>(null);

  const { statistics } = WRAPPED_2026_DATA;

  useWrappedAnimation(
    sectionRef,
    (mm) => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Oversized LeetCode Rewind 125 count-up
        if (combinedCounterRef.current) {
          gsap.fromTo(
            combinedCounterRef.current,
            { innerText: 0 },
            {
              innerText: statistics.leetcodeRewind.totalSolved,
              duration: 1.35,
              ease: 'power3.out',
              snap: { innerText: 1 },
              scrollTrigger: {
                trigger: combinedCounterRef.current,
                start: 'top 85%',
                toggleActions: 'play none none none',
                once: true
              }
            }
          );
        }

        gsap.utils.toArray<HTMLElement>('.w-lc-subcount').forEach((el) => {
          const targetVal = Number(el.dataset.target || 0);
          gsap.fromTo(
            el,
            { innerText: 0 },
            {
              innerText: targetVal,
              duration: 1.2,
              ease: 'power3.out',
              snap: { innerText: 1 },
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none none',
                once: true
              }
            }
          );
        });

        gsap.fromTo(
          '.w-lc-dist-fill',
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.1,
            stagger: 0.12,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: '.w-lc-dist-stack',
              start: 'top 85%',
              toggleActions: 'play none none none',
              once: true
            }
          }
        );

        // 2. Open typographic platform sculptures & proportional vectors
        gsap.fromTo(
          '.w-stat-platform-block',
          { y: 40, opacity: 0, skewY: 2 },
          {
            y: 0,
            opacity: 1,
            skewY: 0,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.w-stat-grid',
              start: 'top 82%',
              toggleActions: 'play none none none',
              once: true
            }
          }
        );

        gsap.fromTo(
          '.w-stat-bar-fill',
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.05,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: '.w-stat-grid',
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

  const { leetcodeRewind } = statistics;

  return (
    <section
      id="wrapped-scene-02"
      ref={sectionRef}
      className="relative min-h-screen w-theme-ink w-poster-grid-bg py-24 md:py-32 px-5 sm:px-10 lg:px-16 overflow-hidden"
      aria-labelledby="wrapped-stats-heading"
    >
      {/* Diagonal Motion-Graphics Background Slash */}
      <svg
        viewBox="0 0 1440 900"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <polygon
          points="0,680 1440,220 1440,420 0,880"
          fill="#2020B8"
          fillOpacity="0.32"
        />
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Scene Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-14 border-b border-[#F4EDDB]/25">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-[#FF6937] text-[#171717] w-font-mono text-xs font-bold tracking-[0.2em] uppercase">
              CHAPTER 02 · LEETCODE REWIND 2026
            </span>
            <span className="w-font-mono text-xs tracking-[0.15em] uppercase text-[#D9F94C]">
              {statistics.snapshotDateLabel}
            </span>
          </div>
          <span className="w-font-mono text-xs text-[#F4EDDB]/80">
            OFFICIAL LEETCODE REWIND · {leetcodeRewind.handle}
          </span>
        </div>

        {/* Monumental Poster Number 125 + Official LeetCode Rewind Difficulty Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-20">
          <div className="lg:col-span-7">
            <div className="w-font-mono text-xs font-bold tracking-[0.22em] uppercase text-[#FF6937] mb-3">
              OFFICIAL LEETCODE REWIND 2026 · PROBLEMS SOLVED
            </div>

            <div className="flex flex-wrap items-baseline gap-5 mb-6">
              <span
                ref={combinedCounterRef}
                aria-hidden="true"
                className="w-font-display font-black text-[clamp(6.5rem,17vw,14.5rem)] leading-[0.82] tracking-[-0.06em] w-extruded-num-lime select-none"
              >
                {leetcodeRewind.totalSolved}
              </span>
              <span className="sr-only">
                {leetcodeRewind.totalSolved} LeetCode problems solved in 2026
              </span>
              <div className="flex flex-col gap-2">
                <span className="px-3 py-1 bg-[#2020B8] text-[#F4EDDB] w-font-mono text-xs font-bold tracking-[0.18em] uppercase -rotate-2">
                  PRIMARY LANGUAGE · {leetcodeRewind.primaryLanguage}
                </span>
                <span className="px-3 py-1 bg-[#D9F94C] text-[#171717] w-font-mono text-xs font-bold tracking-[0.16em] uppercase">
                  {leetcodeRewind.easySolved} EASY · {leetcodeRewind.mediumSolved} MEDIUM · {leetcodeRewind.hardSolved} HARD
                </span>
              </div>
            </div>

            <h2
              id="wrapped-stats-heading"
              className="w-font-display text-3xl sm:text-5xl font-black text-[#F4EDDB] tracking-tight leading-[0.98]"
            >
              {leetcodeRewind.storyHeadline}
            </h2>
          </div>

          {/* Animated Difficulty Distribution & Official Rewind Milestones */}
          <div className="lg:col-span-5 space-y-5">
            <div className="w-lc-dist-stack p-5 bg-[#171717]/90 border-l-4 border-[#D9F94C] space-y-4">
              <div className="w-font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-[#D9F94C]">
                DIFFICULTY DISTRIBUTION &amp; MILESTONES
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between w-font-mono text-xs text-[#F4EDDB] mb-1">
                    <span>EASY</span>
                    <span>
                      <strong className="w-lc-subcount" data-target={leetcodeRewind.easySolved}>
                        {leetcodeRewind.easySolved}
                      </strong>{' '}
                      ({leetcodeRewind.easySharePct}%)
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#F4EDDB]/15 overflow-hidden">
                    <div
                      className="w-lc-dist-fill h-full origin-left bg-[#D9F94C]"
                      style={{ width: `${leetcodeRewind.easySharePct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between w-font-mono text-xs text-[#F4EDDB] mb-1">
                    <span>MEDIUM</span>
                    <span>
                      <strong className="w-lc-subcount" data-target={leetcodeRewind.mediumSolved}>
                        {leetcodeRewind.mediumSolved}
                      </strong>{' '}
                      ({leetcodeRewind.mediumSharePct}%)
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#F4EDDB]/15 overflow-hidden">
                    <div
                      className="w-lc-dist-fill h-full origin-left bg-[#FF6937]"
                      style={{ width: `${leetcodeRewind.mediumSharePct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between w-font-mono text-xs text-[#F4EDDB] mb-1">
                    <span>HARD</span>
                    <span>
                      <strong className="w-lc-subcount" data-target={leetcodeRewind.hardSolved}>
                        {leetcodeRewind.hardSolved}
                      </strong>{' '}
                      ({leetcodeRewind.hardSharePct}%)
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#F4EDDB]/15 overflow-hidden">
                    <div
                      className="w-lc-dist-fill h-full origin-left bg-[#F4EDDB]"
                      style={{ width: '4%' }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F4EDDB]/20 text-center">
                <div className="p-2 bg-[#2020B8]/50">
                  <div className="w-font-display text-xl font-black text-[#D9F94C]">
                    {leetcodeRewind.primaryLanguage}
                  </div>
                  <div className="w-font-mono text-[10px] uppercase tracking-wider text-[#F4EDDB]/80">
                    PRIMARY LANG
                  </div>
                </div>
                <div className="p-2 bg-[#2020B8]/50">
                  <div
                    className="w-lc-subcount w-font-display text-xl font-black text-[#D9F94C]"
                    data-target={leetcodeRewind.dailyChallengesCount}
                  >
                    {leetcodeRewind.dailyChallengesCount}
                  </div>
                  <div className="w-font-mono text-[10px] uppercase tracking-wider text-[#F4EDDB]/80">
                    DAILY DCC
                  </div>
                </div>
                <div className="p-2 bg-[#2020B8]/50">
                  <div
                    className="w-lc-subcount w-font-display text-xl font-black text-[#D9F94C]"
                    data-target={leetcodeRewind.badgesCount}
                  >
                    {leetcodeRewind.badgesCount}
                  </div>
                  <div className="w-font-mono text-[10px] uppercase tracking-wider text-[#F4EDDB]/80">
                    BADGE EARNED
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#F4EDDB]/80 leading-relaxed">
                {leetcodeRewind.storySummary}
              </p>
            </div>
          </div>
        </div>

        {/* 4 Open Sculptural Platform Strips (Zero Boxed Dashboard Cards) */}
        <div className="w-stat-grid divide-y-2 divide-[#F4EDDB]/25 border-y-2 border-[#F4EDDB]">
          {statistics.platforms.map((item, idx) => {
            const isSelected = idx === selectedPlatformIdx;
            return (
              <div
                key={item.id}
                onMouseEnter={() => onSelectPlatform(idx)}
                onClick={() => onSelectPlatform(idx)}
                className={`w-stat-platform-block group cursor-pointer py-7 sm:py-9 px-4 sm:px-8 transition-colors grid grid-cols-1 lg:grid-cols-12 gap-6 items-center ${
                  isSelected
                    ? 'bg-[#2020B8]/80 text-[#F4EDDB]'
                    : 'bg-[#171717]/65 hover:bg-[#2020B8]/40 text-[#F4EDDB]'
                }`}
              >
                {/* Index & Platform Title */}
                <div className="lg:col-span-3 flex items-center gap-4">
                  <span className="w-font-mono text-sm font-bold text-[#D9F94C]">
                    0{idx + 1}
                  </span>
                  <div>
                    <div className="w-font-display text-2xl sm:text-3xl font-black tracking-tight text-[#F4EDDB]">
                      {item.platform}
                    </div>
                    <div className="w-font-mono text-xs text-[#F4EDDB]/75 mt-0.5">
                      {item.handle} · {item.measurementDate}
                    </div>
                  </div>
                </div>

                {/* Oversized Poster Count */}
                <div className="lg:col-span-3 flex items-baseline gap-3">
                  <span
                    className="w-font-display font-black text-6xl sm:text-8xl tracking-[-0.05em] leading-none"
                    style={{ color: item.accentHex }}
                  >
                    {item.count}
                  </span>
                  <span className="w-font-mono text-xs uppercase tracking-[0.14em] text-[#F4EDDB]/70">
                    SOLVED
                  </span>
                </div>

                {/* Proportional Kinetic Vector Bar & Algorithmic Domains */}
                <div className="lg:col-span-4 space-y-2.5">
                  <div className="flex justify-between w-font-mono text-xs text-[#D9F94C]">
                    <span>SHARE OF 216 RECORD</span>
                    <span>{item.shareOfTotalPct}%</span>
                  </div>
                  <div className="h-3 bg-[#171717] overflow-hidden">
                    <div
                      className="w-stat-bar-fill h-full origin-left"
                      style={{
                        width: `${Math.max(6, item.shareOfTotalPct)}%`,
                        backgroundColor: item.accentHex
                      }}
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-[#F4EDDB]/85">
                    {item.domains}
                  </p>
                </div>

                {/* Direct Profile Verification Link */}
                <div className="lg:col-span-2 flex lg:justify-end">
                  <a
                    href={item.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D9F94C] text-[#171717] w-font-mono text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#e5ff70]"
                  >
                    <span>VERIFY PROFILE</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
