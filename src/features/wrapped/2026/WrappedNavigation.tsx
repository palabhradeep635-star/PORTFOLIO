import React, { useEffect, useState } from 'react';
import { ChevronUp, ChevronDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { WRAPPED_2026_CHAPTERS } from './wrapped.config';

interface WrappedNavigationProps {
  activeChapterIndex: number;
  onSelectChapter: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onExit: () => void;
}

export const WrappedNavigation: React.FC<WrappedNavigationProps> = ({
  activeChapterIndex,
  onSelectChapter,
  onPrev,
  onNext,
  onExit
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(false);

  // Keyboard navigation (ArrowLeft / ArrowRight / PageUp / PageDown / Escape / H to toggle dock)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key.toLowerCase() === 'h') {
        setCollapsed((v) => !v);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onExit, onNext, onPrev]);

  return (
    <nav
      aria-label="Wrapped Chapter Controls"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(920px,94vw)] flex flex-col items-center pointer-events-none"
    >
      {/* Collapsible Zen / Cinema Toggle Tab */}
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className="pointer-events-auto px-3.5 py-1 bg-[#171717] text-[#D9F94C] border-2 border-b-0 border-[#F4EDDB] w-font-mono text-[10px] font-bold tracking-[0.16em] uppercase inline-flex items-center gap-1.5 cursor-pointer"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            <span>SHOW CHAPTER DOCK (H)</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>HIDE CONTROLS (H)</span>
          </>
        )}
      </button>

      {/* Solid Ink Control Dock (Zero backdrop-filter over WebGL) */}
      {!collapsed && (
        <div className="pointer-events-auto w-full bg-[#171717] border-2 border-[#F4EDDB] shadow-[6px_6px_0px_#2020B8] px-3 py-2.5 flex items-center justify-between gap-2">
          {/* Previous Chapter Button */}
          <button
            type="button"
            onClick={onPrev}
            disabled={activeChapterIndex <= 0}
            className="px-3 py-1.5 bg-[#222222] hover:bg-[#2020B8] disabled:opacity-40 text-[#F4EDDB] border border-[#F4EDDB]/30 w-font-mono text-xs font-bold uppercase inline-flex items-center gap-1 cursor-pointer shrink-0"
            aria-label="Previous Chapter"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PREV</span>
          </button>

          {/* Direct Chapter Jump Buttons */}
          <div className="flex items-center gap-1 overflow-x-auto py-0.5 px-1">
            {WRAPPED_2026_CHAPTERS.map((ch, idx) => {
              const isCurrent = idx === activeChapterIndex;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(idx)}
                  className={`px-2.5 py-1 w-font-mono text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
                    isCurrent
                      ? 'bg-[#D9F94C] text-[#171717]'
                      : 'bg-[#222222] text-[#F4EDDB]/80 hover:text-[#D9F94C]'
                  }`}
                  title={`Scene ${ch.number}: ${ch.title}`}
                >
                  <span>{ch.number}</span>
                  <span className="hidden lg:inline ml-1 text-[10px]">
                    {ch.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Next Chapter Button */}
          <button
            type="button"
            onClick={onNext}
            disabled={activeChapterIndex >= WRAPPED_2026_CHAPTERS.length - 1}
            className="px-3 py-1.5 bg-[#D9F94C] hover:bg-[#e5ff70] disabled:opacity-40 text-[#171717] w-font-mono text-xs font-bold uppercase inline-flex items-center gap-1 cursor-pointer shrink-0"
            aria-label="Next Chapter"
          >
            <span className="hidden sm:inline">NEXT</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </nav>
  );
};
