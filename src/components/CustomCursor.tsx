import React, { useEffect, useRef } from 'react';
import {
  classifyCursorKind,
  CursorKind,
  stepExponentialFollow
} from '../utils/cursorMotion';

const INTERACTIVE_SELECTOR =
  'a, button, select, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], .cursor-pointer';

/**
 * Minimal architectural custom cursor tailored to the warm paper / obsidian / vermilion palette.
 * - Zero React re-renders on pointer movement; updates GPU transforms directly via refs.
 * - On-demand requestAnimationFrame loop that sleeps automatically when idle (0% CPU at rest).
 * - Frame-rate-independent exponential smoothing (identical feel at 30Hz, 60Hz, 120Hz, 144Hz+).
 * - Gracefully preserves the native OS cursor on touch devices and prefers-reduced-motion.
 */
export const CustomCursor: React.FC = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const ringRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const docEl = document.documentElement;

    let active = false;
    let rafId = 0;
    let lastTime = 0;
    let visible = false;
    let lastTarget: EventTarget | null = null;
    let currentKind: CursorKind = 'default';
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;

    const writeDot = (x: number, y: number) => {
      const dot = dotRef.current;
      if (!dot) return;
      dot.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    };

    const writeRing = (x: number, y: number) => {
      const ring = ringRef.current;
      if (!ring) return;
      ring.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    };

    const setCursorVisible = (next: boolean) => {
      if (visible === next) return;
      visible = next;
      const root = rootRef.current;
      if (root) {
        root.dataset.cursorVisible = next ? 'true' : 'false';
      }
    };

    const setCursorKind = (next: CursorKind) => {
      if (currentKind === next) return;
      currentKind = next;
      const root = rootRef.current;
      if (root) {
        root.dataset.cursorState = next;
      }
    };

    const setCursorPressed = (pressed: boolean) => {
      const root = rootRef.current;
      if (root) {
        root.dataset.cursorPressed = pressed ? 'true' : 'false';
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? (now - lastTime) / 1000 : 1 / 60;
      lastTime = now;

      const step = stepExponentialFollow(
        { x: ringX, y: ringY },
        { x: targetX, y: targetY },
        16.5,
        dt
      );
      ringX = step.x;
      ringY = step.y;
      writeRing(ringX, ringY);

      if (step.settled) {
        rafId = 0;
        lastTime = 0;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const updateTargetKind = (target: EventTarget | null) => {
      if (target === lastTarget) return;
      lastTarget = target;

      if (!(target instanceof Element)) {
        setCursorKind('default');
        return;
      }

      const input = target instanceof HTMLInputElement ? target : null;
      const next = classifyCursorKind({
        tagName: target.tagName,
        type: input?.type ?? null,
        role: target.getAttribute('role'),
        isContentEditable: target instanceof HTMLElement && target.isContentEditable,
        isInteractiveAncestor: Boolean(target.closest(INTERACTIVE_SELECTOR))
      });
      setCursorKind(next);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      targetX = e.clientX;
      targetY = e.clientY;

      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        writeRing(ringX, ringY);
        setCursorVisible(true);
      }

      writeDot(targetX, targetY);
      updateTargetKind(e.target);
      ensureLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      setCursorPressed(true);
    };

    const onPointerUp = () => setCursorPressed(false);
    const onPointerLeave = () => {
      setCursorVisible(false);
      setCursorPressed(false);
    };
    const onWindowBlur = () => {
      setCursorVisible(false);
      setCursorPressed(false);
    };

    const attach = () => {
      if (active) return;
      active = true;
      docEl.classList.add('has-custom-cursor');
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('pointerup', onPointerUp, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave, { passive: true });
      window.addEventListener('blur', onWindowBlur);
    };

    const detach = () => {
      if (!active) return;
      active = false;
      stopLoop();
      setCursorVisible(false);
      setCursorPressed(false);
      setCursorKind('default');
      lastTarget = null;
      docEl.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onWindowBlur);
    };

    const sync = () => {
      if (finePointerMq.matches && !reducedMotionMq.matches) {
        attach();
      } else {
        detach();
      }
    };

    sync();
    finePointerMq.addEventListener?.('change', sync);
    reducedMotionMq.addEventListener?.('change', sync);

    return () => {
      finePointerMq.removeEventListener?.('change', sync);
      reducedMotionMq.removeEventListener?.('change', sync);
      detach();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="minimal-cursor-layer"
      data-cursor-state="default"
      data-cursor-visible="false"
      data-cursor-pressed="false"
      aria-hidden="true"
    >
      <span ref={ringRef} className="minimal-cursor-ring">
        <span className="minimal-cursor-ring__inner" />
      </span>
      <span ref={dotRef} className="minimal-cursor-dot">
        <span className="minimal-cursor-dot__inner" />
      </span>
    </div>
  );
};
