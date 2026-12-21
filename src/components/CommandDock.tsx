import React, { useEffect, useRef, useState } from 'react';
import { FileDown, ArrowUpRight, Menu, X } from 'lucide-react';

interface CommandDockProps {
  onDownloadResume: () => void;
}

const LiveIstClock: React.FC = () => {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
      setTimeStr(`${formatted} IST`);
    };

    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#9CA3AF]">
      {timeStr || 'KOLKATA // IST'}
    </span>
  );
};

const STORY_CHAPTERS = [
  { id: 'prologue', index: '00', label: 'PROLOGUE' },
  { id: 'philosophy', index: '01', label: 'PHILOSOPHY' },
  { id: 'projects', index: '02', label: 'CASE STUDIES' },
  { id: 'evolution', index: '03', label: 'EVOLUTION' },
  { id: 'capabilities', index: '04', label: 'CAPABILITIES' },
  { id: 'epilogue', index: '05', label: 'EPILOGUE' }
];

export const CommandDock: React.FC<CommandDockProps> = ({ onDownloadResume }) => {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeChapter, setActiveChapter] = useState('prologue');

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProgress();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  // Lightweight IntersectionObserver to highlight active narrative chapter
  useEffect(() => {
    const sections = STORY_CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveChapter(entry.target.id);
          }
        });
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 command-dock-surface">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-3">
        {/* Personal Monogram & Film Status */}
        <div className="flex items-center gap-3">
          <a
            href="#prologue"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('prologue');
            }}
            className="group flex items-center gap-2.5 focus-visible:outline-none"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              className="shrink-0"
              aria-hidden="true"
            >
              <rect
                x="1.5"
                y="1.5"
                width="29"
                height="29"
                stroke="#F4F3EF"
                strokeOpacity="0.22"
                strokeWidth="1"
              />
              <path
                d="M8 23L14.5 9L21 23M10.5 18.5H18.5"
                stroke="#E5A93C"
                strokeWidth="1.75"
                strokeLinecap="square"
              />
              <circle cx="24" cy="10" r="2" fill="#2DD4BF" />
            </svg>
            <div className="flex flex-col">
              <span className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#F4F3EF] group-hover:text-[#E5A93C] transition-colors">
                AP // FILM.26
              </span>
              <span className="font-mono-tech text-[9px] tracking-[0.16em] text-[#64748B] hidden sm:inline">
                SEM 3 STORYTELLING EDITION
              </span>
            </div>
          </a>

          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-[#F4F3EF]/10">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF]" />
            <LiveIstClock />
          </div>
        </div>

        {/* Desktop Chapter Navigation with Active Indicator */}
        <nav className="hidden lg:flex items-center gap-5" aria-label="Story Chapters">
          {STORY_CHAPTERS.map((item) => {
            const isActive = activeChapter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative font-mono-tech text-[11px] tracking-[0.14em] transition-colors duration-200 cursor-pointer py-1 ${
                  isActive ? 'text-[#F4F3EF]' : 'text-[#9CA3AF] hover:text-[#F4F3EF]'
                }`}
              >
                <span className="text-[#E5A93C] mr-1">{item.index}.</span>
                {item.label}
                <span
                  className={`block h-[1.5px] bg-[#E5A93C] transition-transform duration-300 origin-left mt-0.5 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onDownloadResume}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-mono-tech tracking-[0.14em] uppercase text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#f0b84d] transition-colors duration-200 cursor-pointer font-medium"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>DOSSIER PDF</span>
          </button>

          <a
            href="https://github.com/palabhradeep635-star"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-mono-tech tracking-[0.14em] uppercase text-[#F4F3EF] border border-[#F4F3EF]/15 hover:border-[#F4F3EF]/40 transition-colors duration-200"
          >
            <span>GITHUB</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#E5A93C]" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 text-[#F4F3EF] border border-[#F4F3EF]/15"
            aria-label="Toggle story navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0B0C0E] border-b border-[#F4F3EF]/12 px-6 py-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#F4F3EF]/10">
            <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#2DD4BF]">
              KOLKATA, IN // CHAPTER INDEX
            </span>
            <LiveIstClock />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {STORY_CHAPTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`text-left py-2 font-mono-tech text-xs tracking-[0.14em] ${
                  activeChapter === item.id
                    ? 'text-[#E5A93C]'
                    : 'text-[#F4F3EF] hover:text-[#E5A93C]'
                }`}
              >
                <span className="text-[#E5A93C] mr-1.5">{item.index}.</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Zero-React-Render Scroll Calibration Ruler */}
      <div className="w-full h-[2px] bg-[#F4F3EF]/5 overflow-hidden">
        <div
          ref={progressBarRef}
          className="h-full w-full bg-gradient-to-r from-[#E5A93C] via-[#2DD4BF] to-[#3B82F6] origin-left"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </header>
  );
};
