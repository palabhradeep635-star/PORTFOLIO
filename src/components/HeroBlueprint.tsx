import React, { useState, useEffect, useRef, memo } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react';
import { PROFILE, EDUCATION, ABOUT_INTRO, ABOUT_TECH_SPECIALIZATION, ABOUT_DIRECTION } from '../constants';

interface HeroBlueprintProps {
  onDownloadResume: () => void;
  isDownloadingPdf: boolean;
}

interface SchematicLayer {
  id: 'sensing' | 'software' | 'neural';
  code: string;
  title: string;
  subtitle: string;
  accent: string;
  summary: string;
  specs: { label: string; value: string }[];
  targetMonograph: string;
  targetLabel: string;
}

const SCHEMATIC_LAYERS: SchematicLayer[] = [
  {
    id: 'sensing',
    code: 'LAYER 01 // EMBEDDED IOT & AUTONOMOUS CONCEPTS',
    title: 'Smart Wardrobe Patent Milestone, AquaSense & AOGIRI',
    subtitle: 'ESP32 · RFID & Sensor Arrays · Ubidots Telemetry · ROS 2 / PX4 Concept',
    accent: '#E5A93C',
    summary:
      'Hardware-software integration spanning the Smart Wardrobe patent application milestone (Semester 3), AquaSense water telemetry, Smart Radar 180° scanning, and AOGIRI search-and-rescue concept research.',
    specs: [
      { label: 'Patent Milestone', value: 'Smart Wardrobe Patent Application (Sem 3)' },
      { label: 'SAR Concept Research', value: 'AOGIRI: RGB+Thermal YOLO · ROS 2 · PX4 · SLAM' },
      { label: 'IoT Prototypes', value: 'AquaSense (ESP32 + Ubidots) & Smart Radar' }
    ],
    targetMonograph: '#monograph-03',
    targetLabel: 'Inspect Smart Wardrobe, AOGIRI & IoT Monographs'
  },
  {
    id: 'software',
    code: 'LAYER 02 // FULL-STACK SYSTEMS & CORE ARCHITECTURE',
    title: 'PACE Collaborative Platform, DBMS & Java OOP',
    subtitle: 'React · Express.js · PostgreSQL · Supabase · Java OOP · Agile Scrum',
    accent: '#2DD4BF',
    summary:
      'Full-stack software engineering through PACE (ongoing multi-user learning and coding productivity platform) paired with Semester 3 depth in Relational DBMS, ACID transactions, and multithreaded Java OOP.',
    specs: [
      { label: 'Full-Stack Platform', value: 'PACE: React, Vite, Node/Express, PostgreSQL, Supabase' },
      { label: 'Data & Concurrency', value: 'Relational Algebra, ACID, Locking, Java Multithreading' },
      { label: 'Methodology', value: 'Agile Scrum · Sprint Planning · User-Centred Design' }
    ],
    targetMonograph: '#monograph-02',
    targetLabel: 'Inspect PACE Full-Stack Platform Monograph'
  },
  {
    id: 'neural',
    code: 'LAYER 03 // AI, COMPUTER VISION & ADVANCED DSA',
    title: 'EfficientNet-B3 Vision Pipeline & Algorithmic C++/Java',
    subtitle: 'EfficientNet-B3 (260×260) · PlantVillage (54,306 Images) · AVL Trees & Graphs',
    accent: '#3B82F6',
    summary:
      'Deep learning computer vision trained on 54,306 PlantVillage images across 38 categories using EfficientNet-B3 transfer learning, grounded in advanced non-linear DSA and statistical inference.',
    specs: [
      { label: 'Vision Architecture', value: 'EfficientNet-B3 · 260 × 260 Input Resolution' },
      { label: 'PlantVillage Dataset', value: '54,306 Total (37,993 Train · 8,158 Val · 8,155 Test)' },
      { label: 'Algorithmic Core', value: 'AVL Trees, Graphs, Heaps, Hashing & Statistical ANOVA' }
    ],
    targetMonograph: '#monograph-01',
    targetLabel: 'Inspect Plant Disease EfficientNet-B3 Monograph'
  }
];

export const HeroBlueprint: React.FC<HeroBlueprintProps> = memo(({ onDownloadResume, isDownloadingPdf }) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const [activeLayerId, setActiveLayerId] = useState<'sensing' | 'software' | 'neural'>('neural');
  const specPanelRef = useRef<HTMLDivElement | null>(null);

  const activeLayer = SCHEMATIC_LAYERS.find((l) => l.id === activeLayerId) || SCHEMATIC_LAYERS[2];

  // Non-blocking 800–1200ms GSAP Entrance Sequence
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      // 1. AP Monogram SVG stroke draw in top dock
      const monogram = document.querySelector<SVGPathElement>('#ap-monogram-path');
      if (monogram) {
        const len = monogram.getTotalLength?.() || 64;
        gsap.set(monogram, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(monogram, { strokeDashoffset: 0, duration: 0.55 }, 0);
      }

      // 2. Staggered command dock entrance
      tl.fromTo(
        '.dock-entrance-item',
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out' },
        0.05
      );

      // 3. Subtle background radial illumination reveal
      tl.fromTo(
        '.hero-illumination',
        { opacity: 0 },
        { opacity: 1, duration: 0.9, ease: 'power3.out' },
        0
      );

      // 4. Line-by-line masked typography reveal
      tl.fromTo(
        '.hero-line-inner',
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.78, stagger: 0.075, ease: 'expo.out' },
        0.12
      );

      // 5. Supporting copy, credentials & CTA entrance
      tl.fromTo(
        '.hero-support-item',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' },
        0.34
      );

      // 6. Hero Neural-to-Silicon schematic assembly & signal path trace
      tl.fromTo(
        '.hero-schematic-shell',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
        0.24
      );

      const signalPaths = heroEl.querySelectorAll<SVGPathElement>('.schematic-signal-path');
      signalPaths.forEach((p) => {
        const length = p.getTotalLength?.() || 180;
        gsap.set(p, { strokeDasharray: length, strokeDashoffset: length });
      });

      tl.to(
        signalPaths,
        { strokeDashoffset: 0, duration: 0.72, stagger: 0.09, ease: 'power3.out' },
        0.38
      );

      tl.fromTo(
        '.schematic-node-group',
        { opacity: 0, scale: 0.92, transformOrigin: 'center center' },
        { opacity: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' },
        0.36
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Smooth specification panel transition on direct node interaction
  const handleSelectLayer = (id: 'sensing' | 'software' | 'neural') => {
    if (id === activeLayerId) return;
    setActiveLayerId(id);
    if (specPanelRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(
        specPanelRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.24, ease: 'power3.out' }
      );
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative pt-24 pb-16 lg:pt-28 lg:pb-24 border-b border-[#F4F3EF]/10 overflow-hidden"
    >
      {/* Restrained Atmospheric Illumination */}
      <div
        className="hero-illumination pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 76% 24%, rgba(229, 169, 60, 0.09) 0%, rgba(45, 212, 191, 0.04) 28%, rgba(11, 12, 14, 0) 64%), linear-gradient(to right, rgba(244, 243, 239, 0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, calc(100% / 6) 100%'
        }}
        aria-hidden="true"
      />

      <div className="arch-container relative z-10">
        {/* Top Metadata Strip */}
        <div className="hero-support-item flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#F4F3EF]/10 font-mono-tech text-xs text-[#8A8F99]">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-2 rounded-full bg-[#2DD4BF]" />
            <span className="text-[#F4F3EF] font-medium">ABHRADEEP PAL</span>
            <span>·</span>
            <span>{PROFILE.location}</span>
          </div>
          <div>
            <span>{EDUCATION[0].institution} · Second-Year B.E. CSE (AI &amp; ML) · Semester 3</span>
          </div>
        </div>

        {/* Main 12-Column Asymmetric Blueprint Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 7 Columns: Monumental Typographic Thesis & Updated Professional Introduction */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-1">
              <span className="line-mask">
                <span className="hero-line-inner font-mono-tech text-xs uppercase tracking-[0.16em] text-[#E5A93C] mb-3">
                  SECOND-YEAR B.E. CSE (AI &amp; ML) · CHANDIGARH UNIVERSITY
                </span>
              </span>

              <h1 className="monolith-headline text-[clamp(2.45rem,5.4vw,4.9rem)] text-[#F4F3EF]">
                <span className="line-mask">
                  <span className="hero-line-inner">From foundations</span>
                </span>
                <span className="line-mask">
                  <span className="hero-line-inner">
                    to <span className="font-serif-italic font-normal text-[#E5A93C]">intelligent</span>
                  </span>
                </span>
                <span className="line-mask">
                  <span className="hero-line-inner">connected systems.</span>
                </span>
              </h1>
            </div>

            <div className="hero-support-item space-y-3 text-base sm:text-[1.06rem] text-[#C5C8D1] leading-relaxed max-w-[64ch]">
              <p>
                {ABOUT_INTRO} {ABOUT_TECH_SPECIALIZATION}
              </p>
              <p className="text-sm sm:text-base text-[#8A8F99]">
                {ABOUT_DIRECTION}
              </p>
            </div>

            {/* Primary CTA Row */}
            <div className="hero-support-item flex flex-wrap items-center gap-3 pt-1">
              <a href="#semester-3" className="btn-monolith btn-monolith-primary">
                <span>Semester 3 Evolution</span>
                <ArrowDown size={15} className="btn-arrow-down" />
              </a>

              <a href="#projects" className="btn-monolith">
                <span>Engineering Monographs</span>
                <ArrowDown size={15} className="btn-arrow-down text-[#2DD4BF]" />
              </a>

              <button
                type="button"
                onClick={onDownloadResume}
                disabled={isDownloadingPdf}
                className="btn-monolith"
              >
                <span>{isDownloadingPdf ? 'Generating PDF…' : 'Download CV Dossier'}</span>
                <Download size={14} className="btn-arrow-down text-[#E5A93C]" />
              </button>
            </div>

            {/* Verified Engineering & Academic Snapshot Ledger */}
            <div className="hero-support-item pt-6 border-t border-[#F4F3EF]/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <div className="font-mono-tech text-[11px] text-[#8A8F99] uppercase">Academic Record</div>
                <div className="font-display font-bold text-lg text-[#F4F3EF] mt-0.5">
                  8.14 / 8.13 SGPA
                </div>
                <div className="font-mono-tech text-[11px] text-[#8A8F99]">
                  Sem 1 &amp; 2 · Sem 3 Pending
                </div>
              </div>

              <div>
                <div className="font-mono-tech text-[11px] text-[#8A8F99] uppercase">Cloud Credential</div>
                <div className="font-display font-bold text-lg text-[#3B82F6] mt-0.5">
                  Azure AZ-900
                </div>
                <div className="font-mono-tech text-[11px] text-[#8A8F99]">
                  Microsoft Certified (May 2026)
                </div>
              </div>

              <div>
                <div className="font-mono-tech text-[11px] text-[#8A8F99] uppercase">Patent Milestone</div>
                <div className="font-display font-bold text-lg text-[#E5A93C] mt-0.5">
                  Smart Wardrobe
                </div>
                <div className="font-mono-tech text-[11px] text-[#8A8F99]">
                  Sem 3 Application Filed
                </div>
              </div>

              <div>
                <div className="font-mono-tech text-[11px] text-[#8A8F99] uppercase">Vision Pipeline</div>
                <div className="font-display font-bold text-lg text-[#2DD4BF] mt-0.5">
                  54,306 Images
                </div>
                <div className="font-mono-tech text-[11px] text-[#8A8F99]">
                  EfficientNet-B3 · 38 Classes
                </div>
              </div>
            </div>

            {/* Direct Profile Links */}
            <div className="hero-support-item flex flex-wrap items-center gap-5 font-mono-tech text-xs text-[#8A8F99] pt-1">
              <span className="uppercase text-[11px] text-[#5A606D]">Verified Profiles:</span>
              <a
                href={PROFILE.actualGithub}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E5A93C] transition-colors"
              >
                GitHub ↗
              </a>
              <a
                href={PROFILE.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E5A93C] transition-colors"
              >
                LeetCode ↗
              </a>
              <a
                href={PROFILE.codeforces}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E5A93C] transition-colors"
              >
                Codeforces ↗
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E5A93C] transition-colors"
              >
                LinkedIn ↗
              </a>
              <a
                href={PROFILE.hackerrank}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E5A93C] transition-colors"
              >
                HackerRank ↗
              </a>
            </div>
          </div>

          {/* Right 5 Columns: Interactive Neural-to-Silicon & Systems Schematic Stage */}
          <div className="lg:col-span-5 hero-schematic-shell monolith-frame crosshair-tl crosshair-br rounded-lg p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#F4F3EF]/10 pb-3.5">
              <div>
                <div className="font-mono-tech text-[11px] text-[#E5A93C] uppercase tracking-widest">
                  SYSTEM ARCHITECTURE // INTERACTIVE SCHEMATIC
                </div>
                <div className="font-display font-semibold text-sm text-[#F4F3EF] mt-0.5">
                  AI, Full-Stack &amp; Embedded Systems Topology
                </div>
              </div>
              <span className="font-mono-tech text-[10px] px-2 py-1 rounded bg-[#161922] border border-[#F4F3EF]/10 text-[#2DD4BF]">
                INSPECT NODE
              </span>
            </div>

            {/* Interactive SVG Schematic Diagram */}
            <div className="rounded-md bg-[#0B0C0E] border border-[#F4F3EF]/10 p-3">
              <svg
                viewBox="0 0 440 245"
                className="w-full h-auto select-none"
                role="img"
                aria-label="Interactive AI, Software, and Embedded architecture schematic"
              >
                <g stroke="rgba(244, 243, 239, 0.04)" strokeWidth="1">
                  <line x1="0" y1="60" x2="440" y2="60" />
                  <line x1="0" y1="122" x2="440" y2="122" />
                  <line x1="0" y1="185" x2="440" y2="185" />
                  <line x1="110" y1="0" x2="110" y2="245" />
                  <line x1="220" y1="0" x2="220" y2="245" />
                  <line x1="330" y1="0" x2="330" y2="245" />
                </g>

                {/* Signal Paths drawn via stroke-dashoffset on entrance */}
                <path
                  className="schematic-signal-path"
                  d="M 118 62 L 220 62 L 220 96"
                  fill="none"
                  stroke={activeLayerId === 'sensing' ? '#E5A93C' : '#4A505E'}
                  strokeWidth={activeLayerId === 'sensing' ? '2.2' : '1.4'}
                />
                <path
                  className="schematic-signal-path"
                  d="M 220 148 L 220 184 L 322 184"
                  fill="none"
                  stroke={activeLayerId === 'software' ? '#2DD4BF' : '#4A505E'}
                  strokeWidth={activeLayerId === 'software' ? '2.2' : '1.4'}
                />
                <path
                  className="schematic-signal-path"
                  d="M 118 62 C 118 184, 210 184, 322 184"
                  fill="none"
                  stroke={activeLayerId === 'neural' ? '#3B82F6' : '#353A45'}
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                />

                {/* Node 01: Embedded IoT & Autonomous Concepts */}
                <g
                  className="schematic-node-group cursor-pointer"
                  onClick={() => handleSelectLayer('sensing')}
                  onMouseEnter={() => handleSelectLayer('sensing')}
                >
                  <rect
                    x="14"
                    y="32"
                    width="172"
                    height="58"
                    rx="6"
                    fill={activeLayerId === 'sensing' ? '#251E12' : '#13161D'}
                    stroke={activeLayerId === 'sensing' ? '#E5A93C' : 'rgba(244,243,239,0.18)'}
                    strokeWidth={activeLayerId === 'sensing' ? '1.8' : '1'}
                  />
                  <circle cx="32" cy="50" r="4" fill="#E5A93C" />
                  <text x="43" y="53" fill="#E5A93C" fontSize="9" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                    01 // EMBEDDED &amp; IOT
                  </text>
                  <text x="26" y="72" fill="#F4F3EF" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">
                    ESP32 · Patent · AOGIRI
                  </text>
                </g>

                {/* Node 02: Full-Stack Software & DBMS */}
                <g
                  className="schematic-node-group cursor-pointer"
                  onClick={() => handleSelectLayer('software')}
                  onMouseEnter={() => handleSelectLayer('software')}
                >
                  <rect
                    x="132"
                    y="94"
                    width="176"
                    height="58"
                    rx="6"
                    fill={activeLayerId === 'software' ? '#142524' : '#13161D'}
                    stroke={activeLayerId === 'software' ? '#2DD4BF' : 'rgba(244,243,239,0.18)'}
                    strokeWidth={activeLayerId === 'software' ? '1.8' : '1'}
                  />
                  <circle cx="150" cy="112" r="4" fill="#2DD4BF" />
                  <text x="161" y="115" fill="#2DD4BF" fontSize="9" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                    02 // FULL-STACK &amp; DBMS
                  </text>
                  <text x="144" y="134" fill="#F4F3EF" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">
                    PACE · Postgres · Java OOP
                  </text>
                </g>

                {/* Node 03: AI, Vision & Advanced DSA */}
                <g
                  className="schematic-node-group cursor-pointer"
                  onClick={() => handleSelectLayer('neural')}
                  onMouseEnter={() => handleSelectLayer('neural')}
                >
                  <rect
                    x="244"
                    y="156"
                    width="182"
                    height="58"
                    rx="6"
                    fill={activeLayerId === 'neural' ? '#141E30' : '#13161D'}
                    stroke={activeLayerId === 'neural' ? '#3B82F6' : 'rgba(244,243,239,0.18)'}
                    strokeWidth={activeLayerId === 'neural' ? '1.8' : '1'}
                  />
                  <circle cx="262" cy="174" r="4" fill="#3B82F6" />
                  <text x="273" y="177" fill="#60A5FA" fontSize="9" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                    03 // AI VISION &amp; DSA
                  </text>
                  <text x="256" y="196" fill="#F4F3EF" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">
                    EfficientNet-B3 · 54.3k Img
                  </text>
                </g>
              </svg>

              {/* Layer Switcher Tabs */}
              <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#F4F3EF]/10 mt-2">
                {SCHEMATIC_LAYERS.map((layer) => {
                  const active = layer.id === activeLayerId;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => handleSelectLayer(layer.id)}
                      className={`px-2.5 py-1.5 rounded text-left font-mono-tech text-[10px] transition-colors cursor-pointer border ${
                        active
                          ? 'bg-[#161922] border-[#E5A93C] text-[#F4F3EF]'
                          : 'bg-transparent border-transparent text-[#8A8F99] hover:text-[#F4F3EF]'
                      }`}
                    >
                      <div className="truncate font-semibold">{layer.id.toUpperCase()}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Layer Specification Panel */}
            <div ref={specPanelRef} className="space-y-3.5">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-wider" style={{ color: activeLayer.accent }}>
                  {activeLayer.code}
                </div>
                <h2 className="font-display font-bold text-lg text-[#F4F3EF] mt-0.5">
                  {activeLayer.title}
                </h2>
                <p className="text-xs text-[#C5C8D1] leading-relaxed mt-1.5">
                  {activeLayer.summary}
                </p>
              </div>

              <div className="border-t border-[#F4F3EF]/10 pt-2">
                {activeLayer.specs.map((s) => (
                  <div key={s.label} className="spec-row !py-2">
                    <span className="spec-label">{s.label}</span>
                    <span className="spec-value">{s.value}</span>
                  </div>
                ))}
              </div>

              <div className="pt-1 flex items-center justify-between">
                <a
                  href={activeLayer.targetMonograph}
                  className="font-mono-tech text-xs text-[#E5A93C] hover:underline inline-flex items-center gap-1.5"
                >
                  <span>{activeLayer.targetLabel}</span>
                  <ArrowDown size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
HeroBlueprint.displayName = 'HeroBlueprint';
