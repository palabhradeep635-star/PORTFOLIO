import React, { useEffect, useRef } from 'react';
import { X, Download, Share2 } from 'lucide-react';
import { WRAPPED_2026_DATA } from './wrapped.data';

/**
 * Generates a high-resolution 1200x1500 downloadable PNG career summary poster ON DEMAND.
 * Does not maintain any continuous canvas loop.
 */
export function downloadWrapped2026SummaryPoster() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Background Ink Base
  ctx.fillStyle = '#171717';
  ctx.fillRect(0, 0, 1200, 1500);

  // 2. Editorial Poster Grid Lines
  ctx.strokeStyle = 'rgba(244, 237, 219, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1200; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1500);
    ctx.stroke();
  }
  for (let y = 0; y <= 1500; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  // 3. Geometric Header Block (Cobalt + Vermilion + Acid Lime)
  ctx.fillStyle = '#2020B8';
  ctx.fillRect(60, 60, 1080, 320);

  ctx.fillStyle = '#FF6937';
  ctx.beginPath();
  ctx.moveTo(780, 60);
  ctx.lineTo(1140, 60);
  ctx.lineTo(960, 380);
  ctx.lineTo(660, 380);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#F4EDDB';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 60, 1080, 320);

  // Header Typography
  ctx.fillStyle = '#D9F94C';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('ANNUAL ENGINEERING ARCHIVE · A YEAR IN THE MAKING', 100, 115);

  ctx.fillStyle = '#F4EDDB';
  ctx.font = '900 84px sans-serif';
  ctx.fillText('ABHRADEEP PAL', 100, 210);

  ctx.fillStyle = '#D9F94C';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('2026 CAREER WRAPPED', 100, 275);

  ctx.fillStyle = '#F4EDDB';
  ctx.font = '500 22px monospace';
  ctx.fillText('B.E. CSE (AI & ML) • CHANDIGARH UNIVERSITY', 100, 335);

  // 4. Block 01: Progress in Numbers (Oct 2026 Snapshot)
  ctx.fillStyle = '#222222';
  ctx.fillRect(60, 420, 520, 360);
  ctx.strokeStyle = '#D9F94C';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 420, 520, 360);

  ctx.fillStyle = '#D9F94C';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('CHAPTER 02 · CODING SNAPSHOT (OCT 2026)', 90, 465);

  ctx.fillStyle = '#F4EDDB';
  ctx.font = '900 92px sans-serif';
  ctx.fillText('216', 90, 565);

  ctx.fillStyle = '#FF6937';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('COMBINED RECORDED PLATFORM COUNT', 90, 600);

  ctx.fillStyle = '#F4EDDB';
  ctx.font = '20px monospace';
  ctx.fillText('• LeetCode:   116   • HackerRank: 84', 90, 655);
  ctx.fillText('• CodeChef:    14   • Codeforces:  2', 90, 695);
  ctx.fillStyle = 'rgba(244, 237, 219, 0.65)';
  ctx.font = '15px monospace';
  ctx.fillText('*Per-platform totals as of Oct 2026', 90, 745);

  // 5. Block 02: Academic Evolution & Credentials
  ctx.fillStyle = '#F4EDDB';
  ctx.fillRect(620, 420, 520, 360);
  ctx.strokeStyle = '#2020B8';
  ctx.lineWidth = 4;
  ctx.strokeRect(620, 420, 520, 360);

  ctx.fillStyle = '#2020B8';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('CHAPTER 03 & 06 · ACADEMICS & CREDENTIALS', 650, 465);

  ctx.fillStyle = '#171717';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Semester 1 SGPA: 8.14', 650, 515);
  ctx.fillText('Semester 2 SGPA: 8.13 (CGPA: 8.135)', 650, 555);
  ctx.fillText('Semester 3: 7 Core CS/AI Domains', 650, 595);

  ctx.fillStyle = '#FF6937';
  ctx.fillRect(650, 625, 460, 125);
  ctx.fillStyle = '#171717';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('MICROSOFT CERTIFIED (MAY 19, 2026)', 670, 660);
  ctx.font = '900 26px sans-serif';
  ctx.fillText('Azure Fundamentals (AZ-900)', 670, 698);
  ctx.font = 'bold 20px monospace';
  ctx.fillText('VERIFIED SCORE: 742', 670, 732);

  // 6. Block 03: Flagship Engineering Systems
  ctx.fillStyle = '#222222';
  ctx.fillRect(60, 820, 1080, 420);
  ctx.strokeStyle = '#F4EDDB';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 820, 1080, 420);

  ctx.fillStyle = '#FF6937';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('CHAPTER 04 & 05 · 2026 FLAGSHIP ENGINEERING & INNOVATION MILESTONES', 95, 870);

  const projects = [
    [
      'PLANT DISEASE DETECTION (EFFICIENTNET-B3)',
      '54,306 PlantVillage images • 38 classes • 260×260 resolution (37,993 / 8,158 / 8,155 splits)'
    ],
    [
      'PACE — COLLABORATIVE LEARNING PLATFORM',
      'Ongoing multi-user build: React, Vite, Node.js, Express, PostgreSQL & Supabase'
    ],
    [
      'SMART WARDROBE — PATENT APPLICATION MILESTONE',
      'ESP32 + RFID intelligent wardrobe automation • 2026 patent application filing milestone'
    ],
    [
      'AOGIRI (CONCEPT) & AQUASENSE (ESP32 IOT)',
      'Proposed SAR hackathon concept architecture + real-time ESP32 water-level telemetry'
    ]
  ];

  projects.forEach(([title, desc], idx) => {
    const py = 925 + idx * 80;
    ctx.fillStyle = '#D9F94C';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`• ${title}`, 95, py);
    ctx.fillStyle = '#F4EDDB';
    ctx.font = '19px monospace';
    ctx.fillText(desc, 118, py + 30);
  });

  // 7. Footer Closing Statement
  ctx.fillStyle = '#D9F94C';
  ctx.fillRect(60, 1280, 1080, 160);
  ctx.fillStyle = '#171717';
  ctx.font = '900 38px sans-serif';
  ctx.fillText('“2026 was the foundation. 2027 is the next iteration.”', 95, 1350);
  ctx.font = 'bold 20px monospace';
  ctx.fillText('ABHRADEEP PAL • /WRAPPED/2026 • GITHUB.COM/PALABHRADEEP635-STAR', 95, 1402);

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = 'Abhradeep_Pal_2026_Career_Wrapped_Poster.png';
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

interface WrappedSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShare: () => void;
}

export const WrappedSummary: React.FC<WrappedSummaryModalProps> = ({
  isOpen,
  onClose,
  onShare
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#171717]/90 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wrapped-summary-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="max-w-2xl w-full bg-[#171717] text-[#F4EDDB] border-4 border-[#D9F94C] shadow-[14px_14px_0px_#2020B8] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-6 border-b-2 border-[#F4EDDB]/20">
          <div>
            <span className="w-font-mono text-xs font-bold uppercase text-[#D9F94C]">
              2026 CAREER WRAPPED · OFFICIAL SUMMARY EDITION
            </span>
            <h3
              id="wrapped-summary-modal-title"
              className="w-font-display text-2xl font-black text-[#F4EDDB]"
            >
              Abhradeep Pal — 2026 Engineering Recap
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="p-2 bg-[#222222] text-[#F4EDDB] hover:bg-[#FF6937] hover:text-[#171717] cursor-pointer"
            aria-label="Close summary modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Summary Card Preview */}
        <div className="p-6 bg-[#2020B8] border-2 border-[#F4EDDB] space-y-5 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4EDDB]/30 pb-3">
            <span className="w-font-display text-2xl font-black text-[#D9F94C]">
              2026 CAREER WRAPPED
            </span>
            <span className="w-font-mono text-xs text-[#F4EDDB]">
              CHANDIGARH UNIVERSITY • B.E. CSE (AI &amp; ML)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 bg-[#171717] border border-[#D9F94C]">
              <div className="w-font-mono text-[10px] text-[#D9F94C]">OCT 2026 CODING</div>
              <div className="w-font-display text-2xl font-black text-[#F4EDDB] mt-0.5">
                216 Combined
              </div>
              <div className="w-font-mono text-[10px] text-[#F4EDDB]/70">
                116 LC • 84 HR • 14 CC • 2 CF
              </div>
            </div>

            <div className="p-3.5 bg-[#171717] border border-[#FF6937]">
              <div className="w-font-mono text-[10px] text-[#FF6937]">ACADEMIC RECORD</div>
              <div className="w-font-display text-2xl font-black text-[#F4EDDB] mt-0.5">
                8.135 CGPA
              </div>
              <div className="w-font-mono text-[10px] text-[#F4EDDB]/70">
                Sem 1: 8.14 • Sem 2: 8.13
              </div>
            </div>

            <div className="p-3.5 bg-[#171717] border border-[#F4EDDB] col-span-2 sm:col-span-1">
              <div className="w-font-mono text-[10px] text-[#D9F94C]">AZURE AZ-900</div>
              <div className="w-font-display text-2xl font-black text-[#F4EDDB] mt-0.5">
                Score 742
              </div>
              <div className="w-font-mono text-[10px] text-[#F4EDDB]/70">
                Verified May 19, 2026
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#171717] border border-[#F4EDDB]/20 space-y-1.5 text-xs">
            <div className="w-font-mono text-[11px] font-bold text-[#D9F94C]">
              KEY 2026 SYSTEMS &amp; RESEARCH:
            </div>
            <p className="text-[#F4EDDB]/90">
              • <strong>Plant Disease Detection:</strong> EfficientNet-B3 (260×260), 54,306 PlantVillage images across 38 classes
            </p>
            <p className="text-[#F4EDDB]/90">
              • <strong>PACE Platform:</strong> Multi-user React, Node, Express, PostgreSQL &amp; Supabase build
            </p>
            <p className="text-[#F4EDDB]/90">
              • <strong>Smart Wardrobe:</strong> 2026 Patent Application Milestone + <strong>AOGIRI</strong> SAR Concept &amp; <strong>AquaSense</strong> ESP32
            </p>
          </div>

          <div className="w-font-serif text-lg text-[#D9F94C] text-center pt-1">
            “{WRAPPED_2026_DATA.finaleScene.closingStatementPart1}{' '}
            {WRAPPED_2026_DATA.finaleScene.closingStatementPart2}”
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onShare}
            className="px-5 py-3 bg-[#FF6937] text-[#171717] w-font-mono text-xs font-bold uppercase inline-flex items-center gap-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>SHARE LINK</span>
          </button>

          <button
            type="button"
            onClick={downloadWrapped2026SummaryPoster}
            className="px-6 py-3 bg-[#D9F94C] text-[#171717] w-font-mono text-xs font-bold uppercase inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>DOWNLOAD HIGH-RES POSTER (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
