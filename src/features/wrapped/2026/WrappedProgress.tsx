import React, { RefObject } from 'react';
import { X, Share2, RotateCcw, Download, Check } from 'lucide-react';
import { WRAPPED_2026_CHAPTERS } from './wrapped.config';

interface WrappedProgressProps {
  activeChapterIndex: number;
  progressFillRef: RefObject<HTMLDivElement | null>;
  onExit: () => void;
  onReplay: () => void;
  onShare: () => void;
  shareCopied: boolean;
  onOpenSummaryModal: () => void;
}

export const WrappedProgress: React.FC<WrappedProgressProps> = ({
  activeChapterIndex,
  progressFillRef,
  onExit,
  onReplay,
  onShare,
  shareCopied,
  onOpenSummaryModal
}) => {
  const currentChapter =
    WRAPPED_2026_CHAPTERS[activeChapterIndex] || WRAPPED_2026_CHAPTERS[0];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#171717] border-b-2 border-[#F4EDDB]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
        {/* Minimal Campaign Branding & Active Chapter Number */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-2 py-0.5 bg-[#D9F94C] text-[#171717] w-font-mono text-xs font-bold tracking-[0.16em] uppercase shrink-0">
            2026 WRAPPED
          </span>
          <div className="w-font-mono text-xs text-[#F4EDDB] truncate">
            <span className="text-[#FF6937] font-bold">
              {currentChapter.number} / 0{WRAPPED_2026_CHAPTERS.length}
            </span>
            <span className="mx-2 text-[#F4EDDB]/40">—</span>
            <span className="hidden sm:inline font-semibold">
              {currentChapter.shortLabel}
            </span>
          </div>
        </div>

        {/* Action Controls: Summary Poster, Share, Replay, Persistent Exit Wrapped */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSummaryModal}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2020B8] hover:bg-[#2b2be0] text-[#F4EDDB] border border-[#D9F94C] w-font-mono text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer"
            title="Generate & Download 2026 Career Summary Poster"
          >
            <Download className="w-3.5 h-3.5 text-[#D9F94C]" />
            <span>POSTER</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#222222] hover:bg-[#303030] text-[#F4EDDB] border border-[#F4EDDB]/30 w-font-mono text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer"
            title="Share 2026 Career Wrapped"
          >
            {shareCopied ? (
              <Check className="w-3.5 h-3.5 text-[#D9F94C]" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-[#FF6937]" />
            )}
            <span className="hidden sm:inline">
              {shareCopied ? 'COPIED' : 'SHARE'}
            </span>
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#222222] hover:bg-[#303030] text-[#F4EDDB] border border-[#F4EDDB]/30 w-font-mono text-[11px] font-bold uppercase cursor-pointer"
            title="Replay from Scene 01"
            aria-label="Replay Wrapped from Scene 01"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D9F94C]" />
          </button>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FF6937] hover:bg-[#ff7f54] text-[#171717] w-font-mono text-[11px] font-bold uppercase tracking-[0.14em] cursor-pointer"
            aria-label="Exit 2026 Career Wrapped and return to portfolio"
          >
            <span>EXIT WRAPPED</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Zero-React-Render Continuous Scroll Progress Bar */}
      <div className="w-full h-1 bg-[#222222] overflow-hidden">
        <div
          ref={progressFillRef}
          className="h-full w-full bg-[#D9F94C] origin-left"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </header>
  );
};
