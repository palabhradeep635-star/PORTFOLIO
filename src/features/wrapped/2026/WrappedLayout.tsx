import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import './wrapped.css';
import { WrappedProgress } from './WrappedProgress';
import { WrappedNavigation } from './WrappedNavigation';
import { WrappedSummary, downloadWrapped2026SummaryPoster } from './WrappedSummary';
import { Wrapped3DStage, WebGLFallbackReason } from './Wrapped3DStage';
import { WebGLFallbackNotice } from '../../fallback/WebGLFallback';
import { useChapterProgress } from './hooks/useChapterProgress';
import { useReducedMotion } from './hooks/useReducedMotion';

interface WrappedLayoutProps {
  children: (props: {
    reducedMotion: boolean;
    activeChapterIndex: number;
    selectedPlatformIdx: number;
    setSelectedPlatformIdx: (idx: number) => void;
    morphProgress: number;
    setMorphProgress: React.Dispatch<React.SetStateAction<number>>;
    onExploreNext: () => void;
    onReplay: () => void;
    onShare: () => void;
    shareCopied: boolean;
    onSaveSummaryPoster: () => void;
    onExitToPortfolio: () => void;
  }) => React.ReactNode;
  onExitToPortfolio: () => void;
  playEntryTransition?: boolean;
}

export const WrappedLayout: React.FC<WrappedLayoutProps> = ({
  children,
  onExitToPortfolio,
  playEntryTransition = false
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const entryOverlayRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [selectedPlatformIdx, setSelectedPlatformIdx] = useState<number>(0);
  const [morphProgress, setMorphProgress] = useState<number>(1);
  const [webglFallbackActive, setWebglFallbackActive] = useState(false);
  const [webglFallbackReason, setWebglFallbackReason] = useState<WebGLFallbackReason>('unsupported');

  const handleWebGLFallbackChange = React.useCallback(
    (active: boolean, reason?: WebGLFallbackReason) => {
      setWebglFallbackActive(active);
      if (reason) setWebglFallbackReason(reason);
    },
    []
  );

  const {
    activeChapterIndex,
    navigateToChapter,
    navigateNext,
    navigatePrev
  } = useChapterProgress(progressFillRef);

  // Scene 00 — Cinematic Entry Choreography (650-800ms transform overlay)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (!playEntryTransition || reducedMotion || !entryOverlayRef.current) {
      if (entryOverlayRef.current) {
        entryOverlayRef.current.style.display = 'none';
      }
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (entryOverlayRef.current) {
            entryOverlayRef.current.style.display = 'none';
          }
        }
      });

      tl.fromTo(
        '.w-entry-curtain-title',
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.32, ease: 'power3.out' }
      )
        .to(
          '.w-entry-curtain-title',
          { yPercent: -100, opacity: 0, duration: 0.25, ease: 'power3.in' },
          '+=0.12'
        )
        .to(
          entryOverlayRef.current,
          {
            scaleY: 0,
            transformOrigin: 'top center',
            duration: 0.42,
            ease: 'expo.inOut'
          },
          '-=0.1'
        );
    }, rootRef);

    return () => ctx.revert();
  }, [playEntryTransition, reducedMotion]);

  const handleReplay = () => {
    navigateToChapter(0);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/wrapped/2026`;
    const shareData = {
      title: 'Abhradeep Pal — 2026 Career Wrapped',
      text: 'Explore Abhradeep Pal’s 2026 Career Wrapped — A Year in the Making.',
      url: shareUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2600);
    } catch {
      setSummaryModalOpen(true);
    }
  };

  const handleSavePoster = () => {
    setSummaryModalOpen(true);
    downloadWrapped2026SummaryPoster();
  };

  return (
    <div ref={rootRef} className="wrapped-2026-root">
      {/* Persistent Continuous 3D WebGL Stage (Tabasco / Lusion / Igloo Inc. Camera Journey) */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        aria-hidden="true"
      >
        <Wrapped3DStage
          activeChapterIndex={activeChapterIndex}
          activePlatformIndex={selectedPlatformIdx}
          morphTo2027Progress={morphProgress}
          reducedMotion={reducedMotion}
          onFallbackChange={handleWebGLFallbackChange}
        />
      </div>

      {/* Automatic 2D / WebGL Fallback Notice ("Less graphics. Same story.") */}
      <WebGLFallbackNotice visible={webglFallbackActive} reason={webglFallbackReason} />

      {/* Scene 00 — Cinematic Entry Curtain (600-800ms) */}
      <div
        ref={entryOverlayRef}
        className="fixed inset-0 z-[60] bg-[#2020B8] flex items-center justify-center pointer-events-none"
        style={{ display: playEntryTransition && !reducedMotion ? 'flex' : 'none' }}
        aria-hidden="true"
      >
        <div className="overflow-hidden px-6 text-center">
          <div className="w-entry-curtain-title w-font-display font-black text-4xl sm:text-6xl text-[#D9F94C] tracking-tight">
            2026 CAREER WRAPPED · A YEAR IN THE MAKING
          </div>
        </div>
      </div>

      {/* Top Dedicated Wrapped Progress & Persistent Exit Bar */}
      <WrappedProgress
        activeChapterIndex={activeChapterIndex}
        progressFillRef={progressFillRef}
        onExit={onExitToPortfolio}
        onReplay={handleReplay}
        onShare={handleShare}
        shareCopied={shareCopied}
        onOpenSummaryModal={() => setSummaryModalOpen(true)}
      />

      {/* Main 9-Chapter Storytelling Stream layered over the continuous 3D stage */}
      <main className="relative z-10">
        {children({
          reducedMotion,
          activeChapterIndex,
          selectedPlatformIdx,
          setSelectedPlatformIdx,
          morphProgress,
          setMorphProgress,
          onExploreNext: () => navigateToChapter(1),
          onReplay: handleReplay,
          onShare: handleShare,
          shareCopied,
          onSaveSummaryPoster: handleSavePoster,
          onExitToPortfolio
        })}
      </main>

      {/* Collapsible Bottom Chapter Control Dock */}
      <WrappedNavigation
        activeChapterIndex={activeChapterIndex}
        onSelectChapter={navigateToChapter}
        onPrev={navigatePrev}
        onNext={navigateNext}
        onExit={onExitToPortfolio}
      />

      {/* On-Demand Career Summary Poster Modal */}
      <WrappedSummary
        isOpen={summaryModalOpen}
        onClose={() => setSummaryModalOpen(false)}
        onShare={handleShare}
      />
    </div>
  );
};
