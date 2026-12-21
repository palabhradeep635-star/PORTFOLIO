import { useEffect, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scopes GSAP timelines and ScrollTriggers strictly to the owning scene container
 * and cleans up only those instances on unmount without affecting the main portfolio.
 */
export function useWrappedAnimation(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (mm: gsap.MatchMedia) => void,
  deps: unknown[] = []
) {
  useEffect(() => {
    const el = scopeRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      setup(mm);
    }, el);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
