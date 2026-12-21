import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowUpRight,
  ArrowDown,
  Download,
  Check,
  Copy,
  ExternalLink,
  Flame,
  Trophy,
  Code2,
  GitCommit,
  FolderOpen,
  Menu,
  Send,
  Layers,
  Cpu,
  Terminal,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  PROFILE,
  EDUCATION,
  ACADEMIC_CREDENTIALS,
  ABOUT_INTRO,
  ABOUT_TECH_SPECIALIZATION,
  ABOUT_DIRECTION
} from './constants';
import {
  getDynamicGreetings,
  getLocalHour24,
  getNextGreetingIndex,
  recordAndGetVisitCount
} from './utils/dynamicGreeting';
import { TelemetryHeatmap, HeatmapDay } from './components/TelemetryHeatmap';
import { GitHubTelemetry, GitHubTelemetryData } from './components/GitHubTelemetry';
import { HorizontalProjectsShowcase } from './components/HorizontalProjectsShowcase';
import { HorizontalCareerTimeline } from './components/HorizontalCareerTimeline';
import { HorizontalSkillsSection } from './components/HorizontalSkillsSection';
import { CinematicOutroSection } from './components/CinematicOutroSection';
import { HorizontalCertificationsGallery } from './components/HorizontalCertificationsGallery';
import { AlgorithmicCodingSection } from './components/AlgorithmicCodingSection';
import { LiquidGlassNavbar } from './components/LiquidGlassNavbar';
import { PortfolioLoader } from './loading/PortfolioLoader';
import { ErrorBoundary } from './features/fallback/ErrorBoundary';
import { NotFoundPage } from './features/fallback/NotFoundPage';
import { MaintenancePage } from './features/fallback/MaintenancePage';
import { ConnectivityStatusOverlay } from './features/fallback/OfflinePage';
import { InlineApiFallback } from './features/fallback/InlineApiFallback';
import { SlowConnectionBanner } from './features/fallback/SlowConnectionBanner';
import { useConnectivity } from './features/fallback/useConnectivity';
import {
  AppRouteMatch,
  SLOW_CONNECTION_THRESHOLD_MS,
  fetchJsonWithTimeout,
  isMaintenanceModeEnabled,
  readTelemetryCache,
  resolveAppRoute,
  writeTelemetryCache
} from './features/fallback/fallbackConfig';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

import flowFieldImg from './assets/images/flow_field_editorial_art_1796405217678.jpg';
import flowFieldWebp from './assets/images/flow_field_editorial_art.webp';



const VisitorGuide: React.FC<{ ready: boolean; onLaunchWrapped: () => void }> = ({ ready, onLaunchWrapped }) => {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLElement>(null);
  const shown = useRef(false);
  const animation = useRef<Animation | null>(null);
  const closing = useRef(false);
  const origin = (el: HTMLElement) => {
    const anchor = document.querySelector('.hero-wrapped-link');
    const rect = el.getBoundingClientRect();
    const button = anchor?.getBoundingClientRect();
    return { x: button ? button.left + button.width / 2 - rect.left - rect.width / 2 : 0,
      y: button ? button.top + button.height / 2 - rect.top - rect.height / 2 : -rect.height / 2 };
  };
  useEffect(() => {
    if (!ready || shown.current) return;
    try { if (localStorage.getItem('portfolio-welcome-seen')) return; } catch {}
    const timer = window.setTimeout(() => {
      shown.current = true;
      try { localStorage.setItem('portfolio-welcome-seen', '1'); } catch {}
      setOpen(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [ready]);
  useEffect(() => {
    const el = dialog.current;
    if (el && open && ready) {
      const position = () => {
        const anchor = document.querySelector('.hero-wrapped-link')?.getBoundingClientRect();
        const visible = anchor && anchor.width > 0 && anchor.height > 0;
        const center = visible ? anchor.left + anchor.width / 2 : window.innerWidth - 36;
        const top = Math.max(16, visible ? anchor.bottom + 18 : 76);
        const left = Math.max(12, Math.min(window.innerWidth - el.offsetWidth - 12, center - el.offsetWidth * .78));
        el.style.left = left + 'px';
        el.style.top = top + 'px';
        el.style.setProperty('--bubble-tip', Math.max(22, Math.min(el.offsetWidth - 22, center - left)) + 'px');
        el.style.maxHeight = Math.max(120, window.innerHeight - top - 16) + 'px';
      };
      position();
      window.addEventListener('resize', position, { passive: true });
      window.addEventListener('scroll', position, { passive: true });
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const { x, y } = origin(el);
        animation.current = el.animate([
          { transform: 'translate('+x+'px,'+y+'px) scale(.08)', opacity: 0, borderRadius: '50%' },
          { transform: 'translate(0,0) scale(1.035)', opacity: 1, borderRadius: '30px', offset: .78 },
          { transform: 'translate(0,0) scale(1)', opacity: 1, borderRadius: '24px' }
        ], { duration: 680, easing: 'cubic-bezier(.18,.8,.22,1)', fill: 'both' });
      }
      return () => { window.removeEventListener('resize', position); window.removeEventListener('scroll', position); animation.current?.cancel(); };
    }
  }, [open, ready]);
  if (!ready || !open) return null;
  const close = (launch = false) => {
    if (closing.current) return;
    closing.current = true;
    const finish = () => { setOpen(false); if (launch) onLaunchWrapped(); };
    const el = dialog.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
    animation.current?.cancel();
    el.classList.add('vw-burst');
    animation.current = el.animate([
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(1.045)', opacity: .9, offset: .25 },
      { transform: 'scale(1.16)', opacity: 0 }
    ], { duration: 290, easing: 'cubic-bezier(.3,0,.6,1)', fill: 'forwards' });
    animation.current.finished.then(finish, () => {});
  };
  return <>
    <style>{`
      .visitor-welcome { color:#eee6d8; position:fixed; z-index:90; background:rgba(31,28,24,.97); border:1px solid #66594b; border-radius:24px; padding:clamp(20px,3vw,30px); width:min(420px,calc(100vw - 24px)); max-height:calc(100dvh - 32px); overflow:auto; margin:0; font-family:inherit; box-shadow:0 20px 70px #0006; }
      .visitor-welcome h2 { font-size:clamp(30px,5vw,39px); font-weight:500; letter-spacing:-.045em; line-height:1.04; margin:15px 0 12px; }
      .visitor-welcome p { font-size:14px; line-height:1.6; color:#c9bdad; margin:0 0 16px; }
      .visitor-welcome button { font:inherit;  }
      .visitor-welcome button:focus-visible { outline:2px solid #ff4f2e; outline-offset:4px; }
      .visitor-welcome .vw-primary { background:#ff4f2e; color:#171511; padding:12px 17px; border:0; border-radius:3px; font-weight:600; }
      .visitor-welcome .vw-secondary { background:none; color:#c9bdad; border:0; padding:12px 0; font-size:13px; }


      @keyframes vw-fade { from { opacity:0; } to { opacity:1; } }
      @media(prefers-reduced-motion:reduce){ .visitor-welcome::backdrop { animation:none; transition:none; } }
    `}</style>
    <aside ref={dialog} className="visitor-welcome" role="region" aria-labelledby="visitor-welcome-title" onKeyDown={e => { if (e.key === 'Escape') close(); }}>
      <span aria-hidden="true" style={{position:'absolute',top:0,left:'var(--bubble-tip, 80%)',width:22,height:8,borderRadius:'0 0 12px 12px',background:'#ff4f2e',transform:'translateX(-50%)'}} />
      <div style={{fontSize:11,letterSpacing:'.14em',textTransform:'uppercase',color:'#b7aa98'}}>A personal note</div>
      <h2 id="visitor-welcome-title">Glad you're here.</h2>
      <p>Thank you for taking a little time out of your day to visit my corner of the internet.</p>
      <p>Behind this portfolio are countless hours of learning, failed attempts, small victories and a genuine love for building things. If you're curious about how far I've come, I've put together a little recap of my 2026 journey.</p>
      <p style={{color:'#eee6d8',marginTop:24}}>Hope you enjoy exploring.<br/>— Abhradeep</p>
      <div style={{borderTop:'1px solid #50473c',paddingTop:20,marginTop:24,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
        <button type="button" className="vw-primary" onClick={() => close(true)}>Explore Wrapped ’26 ↗</button>
        <button type="button" className="vw-secondary" onClick={() => close()}>Continue to portfolio</button>
      </div>
    </aside>
  </>;
};

const EngineeringFilm = React.lazy(() => import('./components/EngineeringJourneyFilm'));
const EngineeringBridge: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [lite, setLite] = useState(true);
  useEffect(() => {
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    setLite(window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches || (memory !== undefined && memory <= 4) || (navigator.hardwareConcurrency || 8) <= 4);
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setNear(true); return; }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, {rootMargin:'700px'});
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} style={{background:'#070a0d',color:'#f3eee5'}}>
    <div style={{height:96,background:'linear-gradient(to bottom, #171511, #070a0d)'}} aria-hidden="true"/>
    <ErrorBoundary scope="section" sectionTitle="Engineering film">
      {near ? <React.Suspense fallback={<div style={{minHeight:'70svh',display:'grid',placeItems:'center'}}>Preparing the engineering journey…</div>}><EngineeringFilm cinematicDepthOfField={!lite}/></React.Suspense> : <div style={{minHeight:'70svh'}}/>}
    </ErrorBoundary>
    <div style={{height:96,background:'linear-gradient(to bottom, #070a0d, #171511)'}} aria-hidden="true"/>
  </div>;
};

const WrappedPage = React.lazy(() => import('./features/wrapped/2026/WrappedPage'));

const WrappedSuspenseFallback: React.FC = () => {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsSlow(true), SLOW_CONNECTION_THRESHOLD_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#bdb4f4] text-[#25213d] flex flex-col items-center justify-center px-6 text-center gap-6">
      <div className="font-mono text-xs font-semibold tracking-[0.2em] uppercase opacity-80">
        2026 Wrapped · Preparing edition…
      </div>
      {isSlow && (
        <div className="max-w-md w-full">
          <SlowConnectionBanner
            visible
            inline
            theme="light"
            contextLabel="2026 Career Wrapped is taking a moment on this connection. Optical recovery guard is keeping your session warm."
          />
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   TELEMETRY & DATA INTERFACES
   ========================================================================== */

interface LcProblemItem {
  id: string;
  name: string;
  slug: string;
  difficulty: string;
  topic: string;
  skills: string[];
  folderUrl: string;
  leetcodeUrl: string;
}

interface LcTopicSummary {
  topic: string;
  count: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  problems: LcProblemItem[];
}

interface DsaProgressData {
  totalSolved: number | null;
  easySolved: number | null;
  mediumSolved: number | null;
  hardSolved: number | null;
  streak: number | null;
  maxStreak: number | null;
  activeDays: number | null;
  ranking: number | null;
  reputation: number | null;
  recentProblems: {
    name: string;
    date: string;
    url: string;
    sha: string;
    difficulty?: string;
    topic?: string;
    leetcodeUrl?: string;
  }[];
  topicBreakdown?: LcTopicSummary[];
  skillCounts?: { name: string; count: number }[];
  totalAvailable?: number;
  easyTotal?: number;
  mediumTotal?: number;
  hardTotal?: number;
  activityDays?: HeatmapDay[];
  peakDayCount?: number;
  lastUpdated: string;
}

interface CodeforcesSubmission {
  id: number;
  problemName: string;
  index: string;
  contestId: number;
  rating: number | null;
  tags: string[];
  language: string;
  timestamp: string;
  url: string;
}

interface CodeforcesProgressData {
  handle: string;
  rating: number | null;
  maxRating: number | null;
  rank: string;
  maxRank: string;
  totalSolved: number | null;
  totalSubmissions: number | null;
  acceptedSubmissions: number | null;
  acceptanceRate: number | null;
  contestsCount: number | null;
  streak: number | null;
  maxStreak?: number | null;
  activeDays?: number | null;
  peakDayCount?: number | null;
  activityDays?: HeatmapDay[];
  recentSolved: CodeforcesSubmission[];
  topTags: { tag: string; count: number }[];
  ratingBreakdown: Record<string, number>;
  lastUpdated: string;
}

/* ==========================================================================
   TOOLKIT & JOURNEY DATA (Preserving 100% of Abhradeep Pal's Portfolio Content)
   ========================================================================== */

interface ToolkitCard {
  id: string;
  index: string;
  categoryKey: 'ai' | 'embedded' | 'core' | 'tools' | 'next';
  title: string;
  description: string;
  tools: string[];
}

const TOOLKIT_CARDS: ToolkitCard[] = [
  {
    id: 'ai',
    index: '01 / Artificial Intelligence',
    categoryKey: 'ai',
    title: 'AI, Deep Learning & Computer Vision',
    description:
      'Training and evaluating convolutional neural networks and transfer-learning pipelines for image classification.',
    tools: [
      'EfficientNet-B3',
      'TensorFlow / Keras',
      'OpenCV',
      'Computer Vision',
      'Transfer Learning',
      'NumPy & Pandas',
      'Model Quantization Research'
    ]
  },
  {
    id: 'embedded',
    index: '02 / Embedded & IoT',
    categoryKey: 'embedded',
    title: 'Embedded Firmware & IoT Telemetry',
    description:
      'Programming ESP32 and Arduino microcontrollers, interfacing sensors, and streaming telemetry to cloud dashboards.',
    tools: [
      'ESP32',
      'Arduino Architecture',
      'Embedded C / C++',
      'MicroPython',
      'Ubidots Cloud Telemetry',
      'I2C / SPI / UART Protocols',
      'Ultrasonic & IR Sensor Arrays',
      'RFID & Servo Actuation'
    ]
  },
  {
    id: 'core',
    index: '03 / Core Languages',
    categoryKey: 'core',
    title: 'Languages & Data Structures',
    description:
      'Writing clean C++ and Python code for data structures, competitive programming, and embedded firmware.',
    tools: [
      'C++17 (STL & Algorithms)',
      'Python',
      'C Programming',
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'Complexity Analysis'
    ]
  },
  {
    id: 'tools',
    index: '04 / Workflow & Environments',
    categoryKey: 'tools',
    title: 'Engineering Tools & Cloud Foundations',
    description:
      'Version control, microcontroller debugging, and Microsoft Azure cloud fundamentals (AZ-900 & AI-900 certified).',
    tools: [
      'Git & GitHub',
      'Arduino IDE',
      'Linux / Bash Environments',
      'VS Code',
      'Microsoft Azure (AZ-900 / AI-900)',
      'Google Colab / Jupyter'
    ]
  },
  {
    id: 'next',
    index: '05 / Horizon (2026–2029)',
    categoryKey: 'next',
    title: 'Exploring Next — Edge AI & Full-Stack Systems',
    description:
      'Studying model quantization for microcontrollers and full-stack web architectures during upcoming semesters.',
    tools: [
      'TensorFlow Lite Micro',
      'Model Quantization (INT8)',
      'React & TypeScript',
      'Embedded Vision Pipelines'
    ]
  }
];

interface JourneyMilestone {
  period: string;
  title: string;
  meta: string;
  description: string;
}

const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    period: '2027 — 2029 · Upcoming Roadmap',
    title: 'Edge AI, Quantized Vision & Full-Stack Engineering',
    meta: 'Target Focus · Model Quantization · Embedded Vision · Web Systems',
    description:
      'Exploring INT8 model quantization for microcontrollers alongside full-stack collaborative software development.'
  },
  {
    period: '2026 · Semesters 2 & 3 Milestones',
    title: 'Computer Vision Research, Patent Filing & Azure Credentials',
    meta: 'Chandigarh University · Sem 2 SGPA 8.22 · EfficientNet-B3 & Patent Filing',
    description:
      'Built an EfficientNet-B3 (260 × 260) plant-disease classification pipeline across 54,306 PlantVillage images (38 classes), filed the Smart Wardrobe patent application, and earned Microsoft AZ-900 & AI-900 certifications.'
  },
  {
    period: '2025 · Semester 1 Foundations',
    title: 'Embedded Systems & IoT Telemetry Prototypes',
    meta: 'Chandigarh University · Sem 1 SGPA 8.05 · ESP32 & Arduino Prototypes',
    description:
      'Built AquaSense (ESP32 water-level telemetry with Ubidots alerts), a 180° ultrasonic-servo radar prototype, and an Arduino line-following and obstacle-avoidance robot.'
  },
  {
    period: '2025 — 2029 · Undergraduate Degree',
    title: 'B.E. in Computer Science & Engineering (AI & ML)',
    meta: `${EDUCATION[0].institution} · ${EDUCATION[0].location} · Cumulative CGPA ${EDUCATION[0].metricValue}/10`,
    description:
      'Specializing in Artificial Intelligence and Machine Learning with an 8.135 cumulative CGPA across Semester 1 (8.05 SGPA) and Semester 2 (8.22 SGPA).'
  },
  {
    period: 'Higher Secondary · Class XII & Entrance Merit',
    title: 'Higher Secondary Science & 97.927 Entrance Percentile',
    meta: `${EDUCATION[1].institution} · ${EDUCATION[1].location} · ${EDUCATION[1].metricValue} Score`,
    description: `${ACADEMIC_CREDENTIALS.entranceExam} Completed Class XII Science in Physics, Chemistry, and Mathematics at Vivkananda Siksha Niketan High School.`
  },
  {
    period: 'Secondary Education · Class X',
    title: 'Secondary School Foundation',
    meta: `${EDUCATION[2].institution} · ${EDUCATION[2].location} · ${EDUCATION[2].metricValue} Score`,
    description:
      'Graduated Class X with 89.14% at Vivkananda Siksha Niketan High School, building core foundations in mathematics and physical sciences.'
  }
];

const WORKING_METHODS = [
  {
    num: '01',
    title: 'Validate hardware and data inputs early.',
    body: 'Whether calibrating an ESP32 sensor or preparing 260 × 260 leaf images for EfficientNet-B3, clean inputs matter most. I check sensor calibration and dataset splits before tuning downstream logic.'
  },
  {
    num: '02',
    title: 'Keep embedded firmware simple and predictable.',
    body: 'On microcontrollers like the ESP32 and Arduino, clear state machines and non-blocking sensor reads keep telemetry reporting and threshold alerts reliable.'
  },
  {
    num: '03',
    title: 'Practice core data structures consistently.',
    body: 'Regular C++ problem solving across LeetCode, HackerRank, and CodeChef strengthens how I write and debug trees, graphs, recursion, and dynamic programming.'
  },
  {
    num: '04',
    title: 'Document completed builds vs. ongoing work.',
    body: 'Each project is documented with clear scope—distinguishing completed research pipelines and hardware prototypes from ongoing repositories and hackathon concepts.'
  }
];

/* ==========================================================================
   LIGHTWEIGHT INTERACTIVE FLOW-FIELD ARTWORK (IntersectionObserver Gated)
   ========================================================================== */

const InteractiveFlowField: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isVisible = false;
    let width = 0;
    let height = 0;
    let tick = 0;
    const pointer = { x: 0.5, y: 0.45, active: false };

    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      speed: 0.0012 + (i % 7) * 0.00025,
      hueOffset: i % 2 === 0 ? '#ff4f2e' : '#f3eee5'
    }));

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      if (!isVisible) return;
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Draw subtle topographic vector field curves
      const rows = 11;
      const cols = 15;
      const cellW = width / cols;
      const cellH = height / rows;

      for (let r = 1; r < rows; r++) {
        for (let c = 1; c < cols; c++) {
          const px = c * cellW;
          const py = r * cellH;
          const dx = px / width - pointer.x;
          const dy = py / height - pointer.y;
          const dist = Math.hypot(dx, dy);
          const influence = pointer.active ? Math.max(0, 1 - dist * 2.4) : 0;

          const angle =
            Math.sin(c * 0.35 + tick) * 0.9 +
            Math.cos(r * 0.42 - tick * 0.8) * 0.9 +
            influence * Math.atan2(dy, dx) * 1.3;

          const len = 8 + influence * 10;
          const x2 = px + Math.cos(angle) * len;
          const y2 = py + Math.sin(angle) * len;

          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle =
            influence > 0.18
              ? `rgba(255, 79, 46, ${0.28 + influence * 0.55})`
              : 'rgba(243, 238, 229, 0.18)';
          ctx.lineWidth = influence > 0.18 ? 1.5 : 1;
          ctx.stroke();
        }
      }

      // Draw drifting telemetry nodes along the field
      for (const p of particles) {
        const angle =
          Math.sin(p.x * 4.5 + tick) * Math.PI * 0.65 +
          Math.cos(p.y * 4.2 - tick * 0.7) * Math.PI * 0.65;
        p.x = (p.x + Math.cos(angle) * p.speed + 1) % 1;
        p.y = (p.y + Math.sin(angle) * p.speed + 1) % 1;

        const sx = p.x * width;
        const sy = p.y * height;
        ctx.beginPath();
        ctx.arc(sx, sy, p.hueOffset === '#ff4f2e' ? 2.1 : 1.5, 0, Math.PI * 2);
        ctx.fillStyle =
          p.hueOffset === '#ff4f2e'
            ? 'rgba(255, 79, 46, 0.85)'
            : 'rgba(243, 238, 229, 0.55)';
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry && entry.isIntersecting);
        window.cancelAnimationFrame(rafId);
        if (isVisible) {
          rafId = window.requestAnimationFrame(drawFrame);
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointer.y = (e.clientY - rect.top) / Math.max(1, rect.height);
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div ref={containerRef} className="flow-art" aria-label="Interactive edge telemetry field artwork">
      <picture className="block absolute inset-0 w-full h-full">
        <source srcSet={flowFieldWebp} type="image/webp" />
        <img
          src={flowFieldImg}
          alt="Generative topographic contour lines representing edge telemetry fields"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="flow-backdrop"
        />
      </picture>
      <canvas ref={canvasRef} />
      <div className="flow-caption">
        <span>Edge Signal Field</span>
        <span className="text-[#ff6746]">Interactive</span>
      </div>
      <div className="flow-footer">
        <span>Move cursor to disturb field</span>
        <span>ESP32 · EfficientNet · C++</span>
      </div>
    </div>
  );
};

/* ==========================================================================
   MAIN PORTFOLIO APPLICATION
   ========================================================================== */

export default function App() {
  const heroRef = useRef<HTMLElement | null>(null);
  const maintenanceEnabled = isMaintenanceModeEnabled();
  const connectivity = useConnectivity();

  // Route classification: portfolio (/), standalone Career Wrapped (/wrapped/2026), or custom 404
  const [routeMatch, setRouteMatch] = useState<AppRouteMatch>(() =>
    typeof window !== 'undefined' ? resolveAppRoute(window.location.pathname) : 'portfolio'
  );
  const [attemptedPath, setAttemptedPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const isWrappedRoute = routeMatch === 'wrapped';
  const [enteredFromBanner, setEnteredFromBanner] = useState<boolean>(false);
  const [wrappedResetKey, setWrappedResetKey] = useState<number>(0);
  const [openMethodIndex, setOpenMethodIndex] = useState<number | null>(0);
  const [wrappedPortalActive, setWrappedPortalActive] = useState<boolean>(false);
  const [wrappedClosingLoaderActive, setWrappedClosingLoaderActive] = useState<boolean>(false);
  const savedPortfolioScrollYRef = useRef<number>(0);

  // Context-aware welcome loader (only plays on initial entry to the main portfolio, never consecutively with Wrapped or fallback routes)
  const [loaderActive, setLoaderActive] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? !maintenanceEnabled && resolveAppRoute(window.location.pathname) === 'portfolio'
      : false
  );

  const handleLoaderComplete = React.useCallback(() => {
    setLoaderActive(false);
  }, []);

  const handleWrappedClosingComplete = React.useCallback(() => {
    setWrappedClosingLoaderActive(false);
  }, []);

  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);
  const heroInViewRef = useRef<boolean>(true);
  const [isMobileHeroViewport, setIsMobileHeroViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 767 : false
  );

  useEffect(() => {
    const onResize = () => {
      setIsMobileHeroViewport(window.innerWidth <= 767);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleHeroVideoCanPlay = React.useCallback(() => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.defaultMuted = true;
    vid.muted = true;
    if (heroInViewRef.current && vid.paused) {
      vid.play().catch(() => {});
    }
  }, []);

  // Pause Hero background video when the Hero is covered or leaves the viewport, and resume when visible
  useEffect(() => {
    if (routeMatch !== 'portfolio' || maintenanceEnabled || heroVideoFailed) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      heroVideoRef.current?.pause();
      return;
    }

    const vidEl = heroVideoRef.current;
    if (vidEl) {
      vidEl.defaultMuted = true;
      vidEl.muted = true;
    }

    let isIntersecting = true;

    const syncPlaybackState = () => {
      const vid = heroVideoRef.current;
      if (!vid) return;
      const aboutEl = document.getElementById('about');
      const coveredByAbout = aboutEl
        ? aboutEl.getBoundingClientRect().top <= 16
        : window.scrollY >= window.innerHeight * 0.94;
      const shouldPlay = !document.hidden && isIntersecting && !coveredByAbout;
      heroInViewRef.current = shouldPlay;

      if (shouldPlay) {
        vid.defaultMuted = true;
        vid.muted = true;
        if (vid.paused && vid.readyState >= 2) {
          vid.play().catch(() => {});
        }
      } else if (!vid.paused) {
        vid.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isIntersecting = entry.isIntersecting && entry.intersectionRatio > 0.05;
          syncPlaybackState();
        }
      },
      { threshold: [0, 0.05, 0.25] }
    );

    if (heroRef.current) {
      observer.observe(heroRef.current);
    }

    window.addEventListener('scroll', syncPlaybackState, { passive: true });
    document.addEventListener('visibilitychange', syncPlaybackState);
    syncPlaybackState();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', syncPlaybackState);
      document.removeEventListener('visibilitychange', syncPlaybackState);
    };
  }, [routeMatch, maintenanceEnabled, heroVideoFailed, isMobileHeroViewport]);

  const handleLoaderExitStart = React.useCallback(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && heroVideoRef.current) {
      heroVideoRef.current.play().catch(() => {});
    }

    if (prefersReducedMotion) return;

    const mediaWrapEl = hero.querySelector('.hero-media-wrap');
    const nameChars = hero.querySelectorAll('.hero-char');
    const navItems = hero.querySelectorAll('.topbar .wordmark, .topbar .topnav a, .topbar .hero-nav-actions > *');
    const scrollCueEl = hero.querySelector('.hero-base');

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // 1. Reveal the landscape gradually after the existing loader
    if (mediaWrapEl) {
      tl.fromTo(
        mediaWrapEl,
        { scale: 1.06, opacity: 0.15 },
        {
          scale: 1,
          opacity: 1,
          duration: 1.45,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        },
        0
      );
    }

    // 2. Introduce Abhradeep Pal using precision text-mask animations
    if (nameChars.length > 0) {
      tl.fromTo(
        nameChars,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.028,
          ease: 'expo.out',
          clearProps: 'transform,opacity'
        },
        0.22
      );
    }

    // 3. Reveal minimal transparent navigation with subtle staggered motion
    if (navItems.length > 0) {
      tl.fromTo(
        navItems,
        { y: -12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        },
        0.44
      );
    }

    // 4. Introduce the scroll indicator last
    if (scrollCueEl) {
      tl.fromTo(
        scrollCueEl,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        },
        0.74
      );
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextRoute = resolveAppRoute(window.location.pathname);
      setRouteMatch(nextRoute);
      setAttemptedPath(window.location.pathname);
      if (nextRoute !== 'portfolio') {
        setLoaderActive(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleLaunchWrapped = () => {
    if (typeof window !== 'undefined') {
      savedPortfolioScrollYRef.current = window.scrollY || 0;
    }
    setLoaderActive(false);
    setEnteredFromBanner(true);
    setWrappedPortalActive(true);
    window.history.pushState({}, '', '/wrapped/2026');
    setRouteMatch('wrapped');
    setAttemptedPath('/wrapped/2026');
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.setTimeout(() => setWrappedPortalActive(false), 520);
  };

  const handleExitWrapped = () => {
    const targetScrollY = savedPortfolioScrollYRef.current;
    setLoaderActive(false);
    setEnteredFromBanner(false);
    setWrappedPortalActive(false);
    setWrappedClosingLoaderActive(true);
    window.history.pushState({}, '', '/');
    setRouteMatch('portfolio');
    setAttemptedPath('/');
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: targetScrollY, behavior: 'auto' });
      ScrollTrigger.refresh();
    });
  };

  const handleWrappedClosingExitStart = React.useCallback(() => {
    const targetScrollY = savedPortfolioScrollYRef.current;
    window.scrollTo({ top: targetScrollY, behavior: 'auto' });
    ScrollTrigger.refresh();
    if (targetScrollY < 120) {
      handleLoaderExitStart();
    }
  }, [handleLoaderExitStart]);

  const handleNavigateHomeFromFallback = () => {
    setLoaderActive(false);
    setEnteredFromBanner(false);
    window.history.pushState({}, '', '/');
    setRouteMatch('portfolio');
    setAttemptedPath('/');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleExploreProjectsFrom404 = () => {
    setLoaderActive(false);
    setEnteredFromBanner(false);
    window.history.pushState({}, '', '/#projects');
    setRouteMatch('portfolio');
    setAttemptedPath('/');
    window.setTimeout(() => {
      const el = document.getElementById('projects');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
  };

  const handleGoBackFrom404 = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      handleNavigateHomeFromFallback();
    }
  };

  // Live IST Clock & Dynamic Time, Location & Situation-Aware Greetings
  const [istTime, setIstTime] = useState<string>('');
  const [localHour, setLocalHour] = useState<number>(() => getLocalHour24());
  const [visitCount] = useState<number>(() => recordAndGetVisitCount());
  const [greetingIndex, setGreetingIndex] = useState<number>(0);
  const dynamicGreetings = useMemo(() => {
    const timeZone =
      typeof Intl !== 'undefined'
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : undefined;
    const locale = typeof navigator !== 'undefined' ? navigator.language : undefined;
    return getDynamicGreetings({
      now: new Date(),
      timeZone,
      locale,
      visitCount,
      isOffline: !connectivity.isOnline,
      isMobile: isMobileHeroViewport
    });
  }, [localHour, visitCount, connectivity.isOnline, isMobileHeroViewport]);
  const activeGreeting = dynamicGreetings[greetingIndex % dynamicGreetings.length] || 'Welcome in';
  // Rotating role descriptor in Hero
  const [roleIndex, setRoleIndex] = useState(0);
  const roles = [
    'AI & Embedded Systems Engineer · Edge Computer Vision',
    'B.E. CSE (AI & ML) @ Chandigarh University · CGPA 8.135',
    'ESP32 Telemetry · EfficientNet-B3 · Algorithmic C++'
  ];

  // Mobile Menu Drawer
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Toolkit Category Filter
  const [activeSkillFilter, setActiveSkillFilter] = useState<'all' | 'ai' | 'embedded' | 'core' | 'tools' | 'next'>('all');

  // Telemetry Platform Tab & Topic Drawer (with localStorage cache + backoff retry + slow-connection tracking)
  const [telemetryPlatform, setTelemetryPlatform] = useState<'all' | 'leetcode' | 'codeforces' | 'github'>('all');
  const [dsaStats, setDsaStats] = useState<DsaProgressData | null>(() => readTelemetryCache<DsaProgressData>('dsa')?.data ?? null);
  const [dsaCachedAt, setDsaCachedAt] = useState<string | null>(() => readTelemetryCache<DsaProgressData>('dsa')?.cachedAt ?? null);
  const [dsaUsingCache, setDsaUsingCache] = useState<boolean>(false);
  const [dsaLoading, setDsaLoading] = useState<boolean>(true);
  const [dsaFailed, setDsaFailed] = useState<boolean>(false);
  const [dsaSlow, setDsaSlow] = useState<boolean>(false);
  const [dsaRetryAttempt, setDsaRetryAttempt] = useState<number>(0);

  const [cfStats, setCfStats] = useState<CodeforcesProgressData | null>(() => readTelemetryCache<CodeforcesProgressData>('codeforces')?.data ?? null);
  const [cfCachedAt, setCfCachedAt] = useState<string | null>(() => readTelemetryCache<CodeforcesProgressData>('codeforces')?.cachedAt ?? null);
  const [cfUsingCache, setCfUsingCache] = useState<boolean>(false);
  const [cfLoading, setCfLoading] = useState<boolean>(true);
  const [cfFailed, setCfFailed] = useState<boolean>(false);
  const [cfSlow, setCfSlow] = useState<boolean>(false);
  const [cfRetryAttempt, setCfRetryAttempt] = useState<number>(0);

  const [ghStats, setGhStats] = useState<GitHubTelemetryData | null>(() => readTelemetryCache<GitHubTelemetryData>('github_summary')?.data ?? null);
  const [ghLoading, setGhLoading] = useState<boolean>(true);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [contactFeedback, setContactFeedback] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // 1. Live IST Clock updater
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        }).format(new Date());
        setIstTime(`${formatted.toUpperCase()} IST`);
        const currentLocalHour = getLocalHour24(new Date());
        setLocalHour((prev) => (prev === currentLocalHour ? prev : currentLocalHour));
      } catch {
        setIstTime('IST (UTC+5:30)');
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // 1B. Cycle dynamic greetings smoothly inside the hero attribution line
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setGreetingIndex((prev) => getNextGreetingIndex(prev, dynamicGreetings.length));
      }
    }, 4200);
    return () => window.clearInterval(timer);
  }, [dynamicGreetings.length]);

  // 2. Subtle role cycler
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [roles.length]);

  // 3. RAF-throttled Kinetic Typography & Restrained Ambient Illumination (CSS custom properties only, zero React re-renders)
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const rect = hero.getBoundingClientRect();
        const rx = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
        const ry = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
        const nx = rx - 0.5;
        const ny = ry - 0.5;
        hero.style.setProperty('--sun-x', `${(nx * 40).toFixed(1)}px`);
        hero.style.setProperty('--sun-y', `${(ny * 24).toFixed(1)}px`);
        hero.style.setProperty('--cursor-x', `${(rx * 100).toFixed(1)}%`);
        hero.style.setProperty('--cursor-y', `${(ry * 100).toFixed(1)}%`);
        hero.style.setProperty('--typo-weight-sans', `${Math.round(790 + nx * 100)}`);
        hero.style.setProperty('--typo-weight-serif', `${Math.round(490 - nx * 80)}`);
        hero.style.setProperty('--typo-tracking', `${(-0.046 + nx * 0.007).toFixed(4)}em`);
        hero.style.setProperty('--typo-shift-x', `${(nx * 8).toFixed(2)}px`);
      });
    };

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      hero.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // 3B. Cinematic Chapter-to-Chapter Scroll Choreography (Hero -> About -> Journey -> Selected Work -> Credentials -> Telemetry -> Contact -> Footer)
  useEffect(() => {
    if (routeMatch !== 'portfolio' || maintenanceEnabled) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Cinematic Transition: Landscape Opening Sequence (.hero) -> Cream-Coloured Editorial About Section (#about)
      //    As the visitor scrolls, the cinematic landscape masks and warms into the cream archival paper About chapter
      //    while the warm-ivory title typography glides upward and hands off to the editorial About heading.
      if (heroRef.current) {
        const heroCoverTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'top top',
            scrub: 0.4
          }
        });

        heroCoverTl
          .to(
            heroRef.current,
            {
              '--hero-cover-veil': 0.96,
              ease: 'none'
            },
            0
          )
          .to(
            '.hero-media-wrap',
            {
              scale: 1.08,
              yPercent: 10,
              ease: 'none'
            },
            0
          )
          .to(
            '.hero-base',
            {
              y: -20,
              opacity: 0,
              duration: 0.36,
              ease: 'power1.inOut'
            },
            0
          )
          .to(
            '#hero-name .hero-word-sans',
            {
              y: -56,
              opacity: 0,
              duration: 0.62,
              ease: 'power2.inOut'
            },
            0.05
          )
          .to(
            '#hero-name .surname',
            {
              y: -42,
              opacity: 0,
              duration: 0.64,
              ease: 'power2.inOut'
            },
            0.1
          );
      }

      // 0. Hairline scroll progress bar (GPU scaleX only)
      const progressBar = document.querySelector('.editorial-scroll-progress');
      if (progressBar) {
        gsap.to(progressBar, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            start: 0,
            end: 'max',
            scrub: 0.15
          }
        });
      }

      // 1B. Coordinated typography entrance on the cream-coloured About section
      gsap.fromTo(
        '#about .about-chapter-header .eyebrow, #about .about-chapter-header .display, #about .about-narrative-col, #about .about-dossier-col',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.82,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 84%',
            once: true
          }
        }
      );

      // 1C. Reversible scroll-linked depth on inner About flow-field backdrop (GPU only)
      gsap.fromTo(
        '#about .flow-art picture',
        { yPercent: 4, scale: 1.04 },
        {
          yPercent: -4,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );

      // 2. Cinematic Transition: Journey Chapter (.journey-chapter) -> Selected Work Chapter (.work-section)
      //    Interpolate only the lightweight CSS veil variable so rapid/reverse scrolling remains smooth
      //    and Selected Work cards reach full brightness promptly once in view.
      gsap.fromTo(
        '.work-section',
        { '--work-cover-veil': 0.3 },
        {
          '--work-cover-veil': 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.journey-chapter',
            start: 'bottom bottom',
            end: 'bottom 25%',
            scrub: true
          }
        }
      );

      // 3. Cinematic Transition: Selected Work Chapter (.work-section) -> Credentials Chapter (.credentials-chapter)
      //    Delay darkening until Credentials overlaps the lower viewport so active cards stay crisp.
      gsap.fromTo(
        '.work-section',
        { '--work-cover-veil': 0 },
        {
          '--work-cover-veil': 0.34,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: '.credentials-chapter',
            start: 'top 62%',
            end: 'top 8%',
            scrub: true
          }
        }
      );

      // 4. Independent Chapter Entrances for Journey, Credentials, Telemetry, Contact, and Footer
      gsap.utils
        .toArray<HTMLElement>(
          '.journey-chapter #education, .credentials-chapter .cohesive-credentials-toolbox, .telemetry-chapter #dsa'
        )
        .forEach((chapterEl) => {
          gsap.fromTo(
            chapterEl,
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: chapterEl,
                start: 'top 85%',
                once: true
              }
            }
          );
        });

      gsap.fromTo(
        '.contact-copy, .contact-form',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.contact-section',
            start: 'top 84%',
            once: true
          }
        }
      );

      gsap.fromTo(
        '.cinematic-outro-section .cinematic-outro-inner',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.cinematic-outro-section',
            start: 'top 86%',
            once: true
          }
        }
      );

      gsap.fromTo(
        '.footer-section .footer',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.footer-section',
            start: 'top 90%',
            once: true
          }
        }
      );

      // About Me progressive narrative phrase illumination
      gsap.fromTo(
        '.narrative-highlight-word',
        { '--highlight-fill': '0%' },
        {
          '--highlight-fill': '100%',
          stagger: 0.14,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 76%',
            end: 'bottom 45%',
            scrub: 0.5
          }
        }
      );

      // About Me InteractiveFlowField subtle reversible mask reveal
      gsap.fromTo(
        '#about .flow-art',
        { clipPath: 'inset(6% 4% 6% 4% round 28px)', opacity: 0.8 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 28px)',
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 88%',
            end: 'top 38%',
            scrub: 0.35
          }
        }
      );

      // Subtle reversible vertical reveal on chapter subdisplay headings
      gsap.utils
        .toArray<HTMLElement>('.journey-chapter .subdisplay, .credentials-chapter .subdisplay, .telemetry-chapter .subdisplay')
        .forEach((heading) => {
          gsap.fromTo(
            heading,
            { y: 18, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: heading,
                start: 'top 92%',
                end: 'top 64%',
                scrub: 0.35
              }
            }
          );
        });

      // Contact closing headline word-by-word reveal
      gsap.fromTo(
        '.talk-title-word',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#contact',
            start: 'top 82%',
            once: true
          }
        }
      );
    });

    return () => ctx.revert();
  }, [routeMatch, maintenanceEnabled]);

  // 4. Live Dynamic Telemetry Fetching (LeetCode + lchub, Codeforces, GitHub) with cache & backoff recovery
  const loadDsaTelemetry = React.useCallback(async (isManualRetry = false) => {
    setDsaLoading(true);
    setDsaSlow(false);
    if (isManualRetry) {
      setDsaRetryAttempt((n) => n + 1);
    }
    try {
      const data = await fetchJsonWithTimeout<DsaProgressData>('/api/dsa-progress', {
        onSlow: () => setDsaSlow(true)
      });
      setDsaStats(data);
      const ts = writeTelemetryCache('dsa', data);
      setDsaCachedAt(ts);
      setDsaUsingCache(false);
      setDsaFailed(false);
      setDsaRetryAttempt(0);
    } catch {
      const cached = readTelemetryCache<DsaProgressData>('dsa');
      if (cached?.data) {
        setDsaStats(cached.data);
        setDsaCachedAt(cached.cachedAt);
        setDsaUsingCache(true);
      }
      setDsaFailed(true);
    } finally {
      setDsaLoading(false);
      setDsaSlow(false);
    }
  }, []);

  const loadCfTelemetry = React.useCallback(async (isManualRetry = false) => {
    setCfLoading(true);
    setCfSlow(false);
    if (isManualRetry) {
      setCfRetryAttempt((n) => n + 1);
    }
    try {
      const data = await fetchJsonWithTimeout<CodeforcesProgressData>('/api/codeforces-progress', {
        onSlow: () => setCfSlow(true)
      });
      setCfStats(data);
      const ts = writeTelemetryCache('codeforces', data);
      setCfCachedAt(ts);
      setCfUsingCache(false);
      setCfFailed(false);
      setCfRetryAttempt(0);
    } catch {
      const cached = readTelemetryCache<CodeforcesProgressData>('codeforces');
      if (cached?.data) {
        setCfStats(cached.data);
        setCfCachedAt(cached.cachedAt);
        setCfUsingCache(true);
      }
      setCfFailed(true);
    } finally {
      setCfLoading(false);
      setCfSlow(false);
    }
  }, []);

  const loadGhSummaryTelemetry = React.useCallback(async () => {
    setGhLoading(true);
    try {
      const data = await fetchJsonWithTimeout<GitHubTelemetryData>('/api/github-contributions');
      setGhStats(data);
      writeTelemetryCache('github_summary', data);
    } catch {
      const cached = readTelemetryCache<GitHubTelemetryData>('github_summary');
      if (cached?.data) {
        setGhStats(cached.data);
      }
    } finally {
      setGhLoading(false);
    }
  }, []);

  // Unified live coding statistics are fetched and cached (30m KV + client cache) inside <AlgorithmicCodingSection />
  // to prevent duplicate requests on mount, scroll, tab switch, or animation.

  // Aggregate 365-day activity across platforms for the unified view
  const combinedActivityDays = useMemo<HeatmapDay[]>(() => {
    const map = new Map<string, number>();
    (dsaStats?.activityDays || []).forEach((d) => {
      map.set(d.date, (map.get(d.date) || 0) + (d.count || 0));
    });
    (cfStats?.activityDays || []).forEach((d) => {
      map.set(d.date, (map.get(d.date) || 0) + (d.count || 0));
    });
    (ghStats?.days || []).forEach((d) => {
      map.set(d.date, (map.get(d.date) || 0) + (d.count || 0));
    });

    if (map.size === 0) return [];

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({
        date,
        count,
        level: count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4
      }));
  }, [dsaStats, cfStats, ghStats]);

  const filteredSkills = useMemo(() => {
    if (activeSkillFilter === 'all') return TOOLKIT_CARDS;
    return TOOLKIT_CARDS.filter((c) => c.categoryKey === activeSkillFilter);
  }, [activeSkillFilter]);

  const activeTopicObj = useMemo(() => {
    if (!selectedTopic || !dsaStats?.topicBreakdown) return null;
    return dsaStats.topicBreakdown.find((t) => t.topic === selectedTopic) || null;
  }, [selectedTopic, dsaStats]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleResumeDownload = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      const { downloadResumePDF } = await import('./utils/generateResumePDF');
      await downloadResumePDF();
    } catch (error) {
      console.error('Resume download failed:', error);
      window.alert('Unable to generate the resume. Please try again.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      setContactStatus('error');
      setContactFeedback('Please fill in your name, email, and message.');
      return;
    }

    setContactStatus('sending');
    setContactFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactForm.name.trim(),
          email: contactForm.email.trim(),
          subject: contactForm.subject.trim() || `Portfolio Inquiry from ${contactForm.name.trim()}`,
          message: contactForm.message.trim()
        })
      });
      const result = await response.json();

      if (response.ok && result.success === true && result.delivered === true) {
        setContactStatus('success');
        setContactFeedback('Message delivered. Abhradeep will respond shortly.');
        setContactForm({ name: '', email: '', subject: '', message: '' });
      } else {
        setContactStatus('error');
        setContactFeedback(result.error || 'Unable to send message right now. Please email directly.');
      }
    } catch {
      setContactStatus('error');
      setContactFeedback('Network error while sending. Please use the direct email link.');
    }
  };

  if (maintenanceEnabled) {
    return <MaintenancePage />;
  }

  if (routeMatch === 'not-found') {
    return (
      <>
        <NotFoundPage
          attemptedPath={attemptedPath}
          onGoHome={handleNavigateHomeFromFallback}
          onGoBack={handleGoBackFrom404}
          onExploreProjects={handleExploreProjectsFrom404}
        />
        <ConnectivityStatusOverlay
          isOnline={connectivity.isOnline}
          isChecking={connectivity.isChecking}
          justReconnected={connectivity.justReconnected}
          offlineOverlayDismissed={connectivity.offlineOverlayDismissed}
          onRetryConnection={connectivity.checkConnection}
          onViewCachedPortfolio={connectivity.dismissOfflineOverlay}
          onReturnHome={handleNavigateHomeFromFallback}
          onDismissReconnected={connectivity.dismissReconnectedToast}
        />
      </>
    );
  }

  if (isWrappedRoute) {
    return (
      <>
        <ErrorBoundary
          scope="wrapped"
          resetKey={wrappedResetKey}
          onReset={() => setWrappedResetKey((k) => k + 1)}
          onReturnHome={handleExitWrapped}
        >
          <React.Suspense fallback={<WrappedSuspenseFallback />}>
            <WrappedPage
              onExitToPortfolio={handleExitWrapped}
              playEntryTransition={enteredFromBanner}
            />
          </React.Suspense>
        </ErrorBoundary>
        <ConnectivityStatusOverlay
          isOnline={connectivity.isOnline}
          isChecking={connectivity.isChecking}
          justReconnected={connectivity.justReconnected}
          offlineOverlayDismissed={connectivity.offlineOverlayDismissed}
          onRetryConnection={connectivity.checkConnection}
          onViewCachedPortfolio={connectivity.dismissOfflineOverlay}
          onReturnHome={handleExitWrapped}
          onDismissReconnected={connectivity.dismissReconnectedToast}
          isWrapped
        />
      </>
    );
  }

  return (
    <div id="top" className="min-h-screen selection:bg-[#ff4f2e] selection:text-[#171511]">
      <ConnectivityStatusOverlay
        isOnline={connectivity.isOnline}
        isChecking={connectivity.isChecking}
        justReconnected={connectivity.justReconnected}
        offlineOverlayDismissed={connectivity.offlineOverlayDismissed}
        onRetryConnection={connectivity.checkConnection}
        onViewCachedPortfolio={connectivity.dismissOfflineOverlay}
        onReturnHome={handleNavigateHomeFromFallback}
        onDismissReconnected={connectivity.dismissReconnectedToast}
      />

      {wrappedPortalActive && (
        <div className="wrapped-shared-transition-portal" aria-hidden="true">
          <span className="portfolio-loader-glass-emblem">
            <picture className="inline-flex shrink-0">
              <source srcSet="/APPLOGOV4-96.webp" type="image/webp" />
              <img
                src="/APPLOGOV4.png"
                alt="AP"
                width={32}
                height={32}
                decoding="async"
                className="portfolio-loader-minimal-logo-img"
              />
            </picture>
          </span>
        </div>
      )}

      {wrappedClosingLoaderActive && (
        <PortfolioLoader
          variant="wrapped-closing"
          onExitStart={handleWrappedClosingExitStart}
          onComplete={handleWrappedClosingComplete}
        />
      )}

      {loaderActive && (
        <PortfolioLoader
          criticalAssetSrc="/assets/aistudio/hero_landscape_1440p_poster.jpg?v=6"
          onExitStart={handleLoaderExitStart}
          onComplete={handleLoaderComplete}
        />
      )}

      <VisitorGuide ready={!loaderActive && !wrappedClosingLoaderActive && !wrappedPortalActive && !mobileMenuOpen} onLaunchWrapped={handleLaunchWrapped} />

      {/* Subtle hairline editorial scroll-progress indicator */}
      <div className="editorial-scroll-progress" aria-hidden="true" />

      {/* Main Portfolio Navbar: Full-Width Transparent at Hero Top -> Floating Liquid Glass Pill on Scroll */}
      <LiquidGlassNavbar
        onLaunchWrapped={handleLaunchWrapped}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      {/* ====================================================================
          CHAPTER 1: HERO — CINEMATIC OPENING TITLE SEQUENCE (Full Viewport)
         ==================================================================== */}
      <header ref={heroRef} className="hero">
        {/* Edge-to-Edge Cinematic Landscape Video Background with Static Poster Fallback */}
        <div className="hero-media-wrap" aria-hidden="true">
          <picture className="block absolute inset-0 w-full h-full">
            <source
              srcSet="/assets/aistudio/hero_landscape_poster_1280.webp 1280w, /assets/aistudio/hero_landscape_poster_1920.webp 1920w"
              sizes="100vw"
              type="image/webp"
            />
            <img
              src="/assets/aistudio/hero_landscape_1440p_poster.jpg?v=6"
              alt=""
              className="hero-video-poster"
              decoding="async"
              fetchPriority="high"
            />
          </picture>
          {!heroVideoFailed && (
            <video
              key={isMobileHeroViewport ? 'hero-vid-720p-v6' : 'hero-vid-1440p-v6'}
              ref={heroVideoRef}
              className="hero-video"
              poster="/assets/aistudio/hero_landscape_1440p_poster.jpg?v=6"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onCanPlay={handleHeroVideoCanPlay}
              onError={() => setHeroVideoFailed(true)}
            >
              <source
                src={
                  isMobileHeroViewport
                    ? '/assets/aistudio/hero_landscape_720p.webm?v=6'
                    : '/assets/aistudio/hero_landscape_1440p.webm?v=6'
                }
                type="video/webm"
              />
              <source
                src={
                  isMobileHeroViewport
                    ? '/assets/aistudio/hero_landscape_720p.mp4?v=6'
                    : '/assets/aistudio/hero_landscape_1440p.mp4?v=6'
                }
                type="video/mp4"
              />
            </video>
          )}
          <div className="hero-video-scrim" />
        </div>

        {/* Preserves exact Hero flex vertical balance while LiquidGlassNavbar floats in fixed viewport coordinates */}
        <div className="topbar-hero-spacer" aria-hidden="true" />

        {/* Full-Viewport Cinematic Title Frame — Abhradeep Pal as the Sole Dominant Element */}
        <div className="hero-stage">
          <div className="hero-opening-composition">
            <div className="name-block">
              <h1 id="hero-name" aria-label="Abhradeep Pal.">
                <span className="hero-word-sans" aria-hidden="true">
                  {'Abhradeep'.split('').map((ch, idx) => (
                    <span key={`fn-${idx}`} className="hero-char-mask">
                      <span className="hero-char">{ch}</span>
                    </span>
                  ))}
                </span>
                <span className="surname" aria-hidden="true">
                  {'Pal'.split('').map((ch, idx) => (
                    <span key={`ln-${idx}`} className="hero-char-mask">
                      <span className="hero-char">{ch}</span>
                    </span>
                  ))}
                  <span className="hero-char-mask">
                    <span className="hero-char name-stop">.</span>
                  </span>
                </span>
              </h1>
            </div>
          </div>
        </div>

        {/* Minimal Scroll Indicator & Preserved Artwork Attribution at the Bottom */}
        <div className="hero-base">
          <div className="hero-attribution">
            <span className="hero-greeting-line" aria-live="polite">
              <span key={activeGreeting} className="hero-greeting-text">
                {activeGreeting}
              </span>
              <span className="hero-attribution-sep" aria-hidden="true">
                ·
              </span>
              <span>Bankura, IN · {istTime || 'IST'}</span>
            </span>
          </div>

          <a href="#about" className="scroll-cue" aria-label="Scroll to About section">
            <span className="scroll-cue-label">Scroll</span>
            <span className="scroll-cue-track" aria-hidden="true">
              <span className="scroll-cue-thumb" />
            </span>
          </a>
        </div>
      </header>

      <main>
        {/* ====================================================================
            CHAPTER 2: ABOUT — INDEPENDENT NARRATIVE, FOCUS & AVAILABILITY CHAPTER
           ==================================================================== */}
        <section id="about" className="chapter-section about-chapter" aria-label="About Abhradeep Pal">
          <div className="chapter-container">
            <div className="about-chapter-header">
              <div className="eyebrow">
                <span className="rule" />
                <span>About</span>
              </div>
              <h2 className="display">
                Behind the <em>systems.</em>
              </h2>
            </div>

            <div className="about-editorial-grid">
              {/* Left Column: Concise Engineering Narrative, Consolidated Facts & Actions */}
              <div className="about-narrative-col story">
                <p className="story-lead">
                  B.E. Computer Science (
                  <span className="narrative-highlight-word">AI &amp; ML</span>) at Chandigarh
                  University (8.135 CGPA) — building{' '}
                  <span className="narrative-highlight-word">computer vision</span>,{' '}
                  <span className="narrative-highlight-word">embedded IoT</span>, and{' '}
                  <span className="narrative-highlight-word">full-stack software</span>.
                </p>

                <p>
                  Led <span className="narrative-highlight-word">Team Zevrae</span> through its
                  B2C-to-B2B apparel pivot (5,000+ units fulfilled), maintain a C++17 DSA archive,
                  and hold 20 verified certificates.
                </p>

                {/* Consolidated Availability, Focus & Core Tracks */}
                <div className="about-meta-summary">
                  <div className="about-meta-top">
                    <div className="about-meta-item">
                      <div className="about-dossier-label">Availability</div>
                      <a href="#contact" className="about-availability-link">
                        <span>2026–2027 Internships</span>
                        <ArrowUpRight size={14} />
                      </a>
                      <p>SWE, vision, embedded IoT &amp; research.</p>
                    </div>

                    <div className="about-meta-item">
                      <div className="about-dossier-label">Focus</div>
                      <div className="about-dossier-title">{roles[roleIndex]}</div>
                    </div>
                  </div>

                  <div className="about-tracks-grid" aria-label="Core technical areas">
                    <div className="about-track-cell">
                      <strong>Computer Vision</strong>
                      <span>EfficientNet-B3 (260×260) · 54,306 images (38 classes)</span>
                    </div>
                    <div className="about-track-cell">
                      <strong>Embedded &amp; IoT</strong>
                      <span>ESP32, Arduino &amp; Ubidots telemetry</span>
                    </div>
                    <div className="about-track-cell">
                      <strong>Cloud &amp; AI</strong>
                      <span>Azure AZ-900 (742) &amp; AI-900 (841)</span>
                    </div>
                    <div className="about-track-cell">
                      <strong>Algorithms</strong>
                      <span>218+ solved across LC, HR, CC &amp; CF</span>
                    </div>
                  </div>
                </div>

                {/* Primary Actions & External Profiles */}
                <div className="about-actions-group">
                  <div className="about-cta-row">
                    <a href="#projects" className="pill primary">
                      <span className="roll">
                        <span>Selected Work</span>
                        <span aria-hidden="true">Selected Work</span>
                      </span>
                      <ArrowDown size={15} />
                    </a>

                    <button
                      type="button"
                      onClick={handleResumeDownload}
                      disabled={isDownloadingPdf}
                      className="pill"
                    >
                      <span className="roll">
                        <span>{isDownloadingPdf ? 'Generating PDF…' : 'Download Résumé'}</span>
                        <span aria-hidden="true">
                          {isDownloadingPdf ? 'Generating PDF…' : 'Download Résumé'}
                        </span>
                      </span>
                      <Download size={14} />
                    </button>
                  </div>

                  <div className="about-profile-links" aria-label="Engineering profiles">
                    <a href={PROFILE.actualGithub} target="_blank" rel="noopener noreferrer">
                      <span>GitHub ↗</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
                      <span>LinkedIn ↗</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <a href={PROFILE.leetcode} target="_blank" rel="noopener noreferrer">
                      <span>LeetCode ↗</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <a href={PROFILE.codeforces} target="_blank" rel="noopener noreferrer">
                      <span>Codeforces ↗</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Column: Balanced Interactive Flow Field Centerpiece */}
              <div className="about-dossier-col">
                <InteractiveFlowField />
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            CHAPTER 3: JOURNEY — INDEPENDENT ACADEMIC & CAREER EVOLUTION CHAPTER
           ==================================================================== */}
        <EngineeringBridge />
        <section className="chapter-section journey-chapter" aria-label="Engineering Journey">
          <div className="chapter-container">
            <HorizontalCareerTimeline />
          </div>
        </section>

        {/* ====================================================================
            CHAPTER 4: SELECTED WORK — INDEPENDENT HORIZONTAL CASE STUDY CHAPTER
           ==================================================================== */}
        <HorizontalProjectsShowcase />

        {/* ====================================================================
            CHAPTER 5: CREDENTIALS — INDEPENDENT CERTIFICATIONS & TOOLKIT CHAPTER
           ==================================================================== */}
        <section className="chapter-section credentials-chapter" aria-label="Verified Credentials and Technical Toolkit">
          <div className="chapter-container">
            <div className="cohesive-credentials-toolbox">
              <HorizontalCertificationsGallery />
              <HorizontalSkillsSection />
            </div>
          </div>
        </section>

        {/* ====================================================================
            CHAPTER 6: TELEMETRY — INDEPENDENT ALGORITHMIC & OPEN-SOURCE CHAPTER
           ==================================================================== */}
        <section className="chapter-section telemetry-chapter" aria-label="Live Engineering Telemetry">
          <div className="chapter-container">
            <ErrorBoundary scope="section" sectionTitle="Live Engineering Telemetry">
              <AlgorithmicCodingSection />
            </ErrorBoundary>
          </div>
        </section>

        {/* ====================================================================
            CHAPTER 7: CONTACT — INDEPENDENT CONVERSATION CHAPTER
           ==================================================================== */}
        <section id="contact" className="contact-section" aria-label="Contact Abhradeep Pal">
          <div className="contact-inner">
            <div className="contact-grid">
              <div className="contact-copy">
                <div className="eyebrow">
                  <span className="rule" />
                  <span>Contact</span>
                </div>
                <h2 className="display talk-title">
                  <span className="talk-title-word inline-block mr-3">Let’s</span>
                  <em className="talk-title-word inline-block">talk.</em>
                </h2>

                <p>
                  Open to internships and collaborations in software, computer vision, and embedded IoT.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="direct-mail"
                    aria-label="Copy email address"
                  >
                    <span>{PROFILE.email}</span>
                    {copiedEmail ? (
                      <Check size={15} className="text-[#4ab986]" />
                    ) : (
                      <Copy size={14} className="text-[#ff6746]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResumeDownload}
                    className="pill dark-pill"
                  >
                    <span className="roll">
                      <span>Download CV (PDF)</span>
                      <span aria-hidden="true">Download CV (PDF)</span>
                    </span>
                    <Download size={14} />
                  </button>
                </div>

                {copiedEmail && (
                  <p className="!mt-3 !mb-0 font-mono text-xs text-[#4ab986]">
                    Copied {PROFILE.email} to clipboard.
                  </p>
                )}
              </div>

              {/* Live Resend-backed Contact Form */}
              <form onSubmit={handleContactSubmit} className="contact-form liquid-glass-card" noValidate>
                <div className="field-grid">
                  <div className="field">
                    <label htmlFor="contact-name">Your Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="Priya Sharma"
                      className="liquid-glass-input"
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="contact-email">Your Email</label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="priya@company.com"
                      className="liquid-glass-input"
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    type="text"
                    placeholder="Edge AI Internship / Project Collaboration"
                    className="liquid-glass-input"
                    value={contactForm.subject}
                    onChange={(e) =>
                      setContactForm((prev) => ({ ...prev, subject: e.target.value }))
                    }
                  />
                </div>

                <div className="field">
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="contact-message" className="!mb-0">
                      Message
                    </label>
                    {contactForm.message.length > 0 && (
                      <span className="text-xs text-[#8e877b] tabular-nums">
                        {contactForm.message.length}
                      </span>
                    )}
                  </div>
                  <textarea
                    id="contact-message"
                    required
                    placeholder="Tell me about the system, problem, or role you have in mind..."
                    className="liquid-glass-input"
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                  />
                </div>

                <div className="form-foot">
                  <button
                    type="submit"
                    disabled={contactStatus === 'sending'}
                    className="submit-btn"
                  >
                    <span>
                      {contactStatus === 'sending' ? 'Sending…' : 'Send Message'}
                    </span>
                    <Send size={15} />
                  </button>

                  {contactStatus === 'error' && (
                    <div className="flex items-center gap-2 font-mono text-xs text-[#ff6746]">
                      <AlertCircle size={15} />
                      <span>{contactFeedback}</span>
                    </div>
                  )}
                </div>

                {contactStatus === 'success' && (
                  <div className="contact-success-glass-card" role="status" aria-live="polite">
                    <svg
                      viewBox="0 0 40 40"
                      className="w-9 h-9 shrink-0"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        stroke="#4ab986"
                        strokeWidth="2.5"
                        className="checkmark-draw-circle"
                      />
                      <path
                        d="M12.5 20.5L17.8 25.5L27.8 14.5"
                        stroke="#4ab986"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="checkmark-draw-path"
                      />
                    </svg>
                    <div>
                      <div className="text-xs font-bold text-[#f3eee5]">
                        Message sent
                      </div>
                      <div className="font-mono text-[11px] text-[#4ab986] mt-0.5">
                        {contactFeedback}
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* ====================================================================
            CHAPTER 7.5: CINEMATIC EPILOGUE — 3D RUBIK'S CUBE OUTRO SEQUENCE
           ==================================================================== */}
        <CinematicOutroSection />

        {/* ====================================================================
            CHAPTER 8: FOOTER — INDEPENDENT EDITORIAL COLOPHON
           ==================================================================== */}
        <footer className="footer-section">
          <div className="contact-inner">
            <div className="footer">
              <div className="footer-top">
                <div>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Return to top of portfolio"
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="inline-flex items-center gap-3.5 cursor-pointer select-none transition-opacity duration-200 hover:opacity-85"
                  >
                    <picture className="inline-flex shrink-0">
                      <source srcSet="/APPLOGOV4-96.webp" type="image/webp" />
                      <img
                        src="/APPLOGOV4.png"
                        alt="AP Logo"
                        width={38}
                        height={38}
                        loading="lazy"
                        decoding="async"
                        className="w-9 h-9 object-contain shrink-0 select-none"
                      />
                    </picture>
                    <h2 className="footer-mark">
                      Abhradeep <em>Pal.</em>
                    </h2>
                  </div>
                  <p className="mt-3 max-w-md text-sm text-[#bcb5a8] leading-relaxed">
                    {PROFILE.title} · {PROFILE.subtitle}.
                  </p>
                </div>

                <div className="footer-col">
                  <h3>Chapters</h3>
                  <div className="footer-links">
                    <a href="#about">About</a>
                    <a href="#education">Journey</a>
                    <a href="#projects">Selected Work</a>
                    <a href="#certifications">Credentials</a>
                    <a href="#dsa">Telemetry</a>
                    <a href="#contact">Contact</a>
                  </div>
                </div>

                <div className="footer-col">
                  <h3>Profiles</h3>
                  <div className="footer-links">
                    <a
                      href={PROFILE.actualGithub}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <img
                        src="/assets/brands/github.svg"
                        alt="GitHub"
                        width={15}
                        height={15}
                        loading="lazy"
                        decoding="async"
                        className="w-[15px] h-[15px] object-contain shrink-0"
                      />
                      <span>GitHub ↗</span>
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <img
                        src="/assets/brands/linkedin.svg"
                        alt="LinkedIn"
                        width={15}
                        height={15}
                        loading="lazy"
                        decoding="async"
                        className="w-[15px] h-[15px] object-contain shrink-0"
                      />
                      <span>LinkedIn ↗</span>
                    </a>
                    <a
                      href={PROFILE.leetcode}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <img
                        src="/assets/brands/leetcode.svg"
                        alt="LeetCode"
                        width={15}
                        height={15}
                        loading="lazy"
                        decoding="async"
                        className="w-[15px] h-[15px] object-contain shrink-0"
                      />
                      <span>LeetCode ↗</span>
                    </a>
                    <a
                      href={PROFILE.codeforces}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <img
                        src="/assets/brands/codeforces.svg"
                        alt="Codeforces"
                        width={15}
                        height={15}
                        loading="lazy"
                        decoding="async"
                        className="w-[15px] h-[15px] object-contain shrink-0"
                      />
                      <span>Codeforces ↗</span>
                    </a>
                    <a
                      href={PROFILE.hackerrank}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <img
                        src="/assets/brands/hackerrank.svg"
                        alt="HackerRank"
                        width={15}
                        height={15}
                        loading="lazy"
                        decoding="async"
                        className="w-[15px] h-[15px] object-contain shrink-0"
                      />
                      <span>HackerRank ↗</span>
                    </a>
                    <a
                      href={PROFILE.codechef}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <img
                        src="/assets/brands/codechef.svg"
                        alt="CodeChef"
                        width={15}
                        height={15}
                        loading="lazy"
                        decoding="async"
                        className="w-[15px] h-[15px] object-contain shrink-0"
                      />
                      <span>CodeChef ↗</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="footer-bottom">
                <span>© 2027 Abhradeep Pal · All rights reserved</span>
                <span>{PROFILE.location} · {istTime || 'IST'}</span>
                <a href="#top" className="hover:text-[#ff4f2e] transition-colors">
                  Back to top ↑
                </a>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
