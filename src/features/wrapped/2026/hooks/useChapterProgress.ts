import { useEffect, useState, useCallback, RefObject } from 'react';
import { WRAPPED_2026_CHAPTERS } from '../wrapped.config';

interface UseChapterProgressResult {
  activeChapterIndex: number;
  activeChapterId: string;
  navigateToChapter: (index: number) => void;
  navigateNext: () => void;
  navigatePrev: () => void;
}

export function useChapterProgress(
  progressFillRef?: RefObject<HTMLDivElement | null>,
  onScrollRatioChange?: (ratio: number) => void
): UseChapterProgressResult {
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);

  // IntersectionObserver for chapter detection without scroll-frame React re-renders
  useEffect(() => {
    const elements = WRAPPED_2026_CHAPTERS.map((ch) => document.getElementById(ch.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = WRAPPED_2026_CHAPTERS.findIndex((c) => c.id === entry.target.id);
            if (idx !== -1) {
              setActiveChapterIndex(idx);
            }
          }
        });
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: 0
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Passive RAF scroll progress updates directly to DOM ref & 3D callback (zero React state updates)
  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      );
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (progressFillRef?.current) {
        progressFillRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (onScrollRatioChange) {
        onScrollRatioChange(ratio);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [progressFillRef, onScrollRatioChange]);

  const navigateToChapter = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(WRAPPED_2026_CHAPTERS.length - 1, index));
    const target = document.getElementById(WRAPPED_2026_CHAPTERS[clamped].id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const navigateNext = useCallback(() => {
    navigateToChapter(activeChapterIndex + 1);
  }, [activeChapterIndex, navigateToChapter]);

  const navigatePrev = useCallback(() => {
    navigateToChapter(activeChapterIndex - 1);
  }, [activeChapterIndex, navigateToChapter]);

  return {
    activeChapterIndex,
    activeChapterId: WRAPPED_2026_CHAPTERS[activeChapterIndex]?.id || WRAPPED_2026_CHAPTERS[0].id,
    navigateToChapter,
    navigateNext,
    navigatePrev
  };
}
