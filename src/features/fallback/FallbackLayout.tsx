import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  OPTICAL_STUDIES,
  OPTICAL_STUDY_ORDER,
  OpticalErrorCode,
  resolveOpticalCodeFromPathname
} from './opticalStudies';
import { ByteMascotVariant } from './ByteMascot';
import './fallback.css';
// The error-page renderer is not needed on a healthy portfolio visit.
// If the chunk cannot load (e.g. offline), keep the error UI usable.
const OpticalGlassStage = React.lazy(() => import('./OpticalGlassStage')
  .then(module => ({default:module.OpticalGlassStage}))
  .catch(() => ({default: () => null})));


export interface FallbackAction {
  label: string;
  onClick?: () => void;
  href?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: React.ReactNode;
  disabled?: boolean;
  external?: boolean;
}

export interface FallbackLayoutProps {
  variant: ByteMascotVariant;
  opticalCode?: OpticalErrorCode;
  theme?: 'light' | 'dark' | 'wrapped';
  codeIdentifier?: string;
  eyebrow: string;
  heading: React.ReactNode;
  message: string;
  quip?: string;
  actions: FallbackAction[];
  onBrandClick?: () => void;
  footerNote?: string;
  diagnostics?: string | null;
  children?: React.ReactNode;
}

function inferOpticalCode(
  variant: ByteMascotVariant,
  explicitCode?: OpticalErrorCode,
  codeIdentifier?: string
): OpticalErrorCode {
  if (explicitCode && OPTICAL_STUDIES[explicitCode]) {
    return explicitCode;
  }
  const idUpper = (codeIdentifier || '').toUpperCase();
  for (const candidate of OPTICAL_STUDY_ORDER) {
    if (idUpper.includes(candidate)) {
      return candidate;
    }
  }
  switch (variant) {
    case 'offline':
      return 'OFFLINE';
    case 'maintenance':
      return '503';
    case 'api-failure':
      return '502';
    case 'error':
      return '500';
    case 'slow-connection':
      return '504';
    default:
      return typeof window !== 'undefined'
        ? resolveOpticalCodeFromPathname(window.location.pathname)
        : '404';
  }
}

/**
 * Magnetic hover wrapper with spring return for pill recovery buttons
 */
const MagneticPillAction: React.FC<{
  action: FallbackAction;
  motionPaused: boolean;
  onTriggerExit: (cb: () => void) => void;
}> = ({ action, motionPaused, onTriggerExit }) => {
  const elRef = useRef<HTMLAnchorElement & HTMLButtonElement>(null);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (motionPaused) return;
    const el = elRef.current;
    if (!el || action.disabled) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    gsap.to(el, {
      x: dx * 0.22,
      y: dy * 0.26,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  };

  const handlePointerLeave = () => {
    const el = elRef.current;
    if (!el) return;
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.55,
      ease: 'elastic.out(1, 0.45)',
      overwrite: 'auto'
    });
  };

  const isPrimary = action.variant === 'primary';
  const className = `opt404-pill-btn ${isPrimary ? 'is-primary' : 'is-secondary'}`;
  const cleanLabel = action.label.replace(/\s*↗$/, '');
  const showArrow = isPrimary && !action.icon;

  if (action.href) {
    return (
      <a
        ref={elRef}
        href={action.href}
        target={action.external ? '_blank' : undefined}
        rel={action.external ? 'noopener noreferrer' : undefined}
        className={className}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={(e) => {
          if (
            !action.external &&
            !action.href?.startsWith('mailto:') &&
            !e.metaKey &&
            !e.ctrlKey
          ) {
            e.preventDefault();
            const targetHref = action.href!;
            onTriggerExit(() => {
              window.location.assign(targetHref);
            });
          }
        }}
      >
        <span>{cleanLabel}</span>
        {showArrow && (
          <span className="opt404-action-arrow" aria-hidden="true">
            ↗
          </span>
        )}
      </a>
    );
  }

  return (
    <button
      ref={elRef}
      type="button"
      disabled={action.disabled}
      className={className}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => {
        if (!action.onClick) return;
        const lower = cleanLabel.toLowerCase();
        if (isPrimary && (lower.includes('home') || lower.includes('portfolio'))) {
          onTriggerExit(() => action.onClick?.());
        } else {
          action.onClick();
        }
      }}
    >
      <span>{cleanLabel}</span>
      {showArrow && (
        <span className="opt404-action-arrow" aria-hidden="true">
          ↗
        </span>
      )}
    </button>
  );
};

export const FallbackLayout: React.FC<FallbackLayoutProps> = ({
  variant,
  opticalCode,
  codeIdentifier,
  eyebrow,
  actions,
  onBrandClick,
  diagnostics,
  children
}) => {
  const activeCode = useMemo(
    () => inferOpticalCode(variant, opticalCode, codeIdentifier),
    [variant, opticalCode, codeIdentifier]
  );

  const study = OPTICAL_STUDIES[activeCode] || OPTICAL_STUDIES['404'];

  const [motionPaused, setMotionPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  // Start on chapter index 3 ("04") so the primary signature quote is displayed first
  const [quoteIndex, setQuoteIndex] = useState(3);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const quoteHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const quoteSublineRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    setQuoteIndex(3);
  }, [activeCode]);

  const richQuotes = study.richQuotes;
  const activeEntry = richQuotes[quoteIndex % richQuotes.length] || richQuotes[0];
  const quoteWords = useMemo(() => activeEntry.quote.split(' '), [activeEntry.quote]);

  // Entrance choreography for top bar and bottom editorial split
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell || motionPaused) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.opt404-topbar',
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', delay: 0.12 }
      );
      gsap.fromTo(
        '.opt404-bottom-grid',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 1.25, ease: 'power3.out', delay: 0.26 }
      );
    }, shell);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Staggered typography reveal on quote change
  useEffect(() => {
    const headingEl = quoteHeadingRef.current;
    const sublineEl = quoteSublineRef.current;
    if (!headingEl) return;

    const words = headingEl.querySelectorAll('.opt404-quote-word');
    if (!words.length) return;

    if (motionPaused) {
      gsap.set(words, { opacity: 1, y: 0, filter: 'blur(0px)' });
      if (sublineEl) gsap.set(sublineEl, { opacity: 1, y: 0 });
      return;
    }

    gsap.killTweensOf(words);
    gsap.fromTo(
      words,
      { opacity: 0, y: 12, filter: 'blur(7px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.78,
        stagger: 0.045,
        ease: 'power3.out'
      }
    );

    if (sublineEl) {
      gsap.killTweensOf(sublineEl);
      gsap.fromTo(
        sublineEl,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.7, delay: 0.18, ease: 'power2.out' }
      );
    }
  }, [activeEntry.quote, activeCode, motionPaused]);

  const cycleToNextQuote = useCallback(
    (targetIdx?: number) => {
      const headingEl = quoteHeadingRef.current;
      const sublineEl = quoteSublineRef.current;
      const words = headingEl?.querySelectorAll('.opt404-quote-word');

      if (!motionPaused && words && words.length > 0) {
        if (sublineEl) {
          gsap.to(sublineEl, { opacity: 0, y: -4, duration: 0.26, ease: 'power2.in' });
        }
        gsap.to(words, {
          opacity: 0,
          y: -8,
          filter: 'blur(5px)',
          duration: 0.34,
          stagger: 0.018,
          ease: 'power2.in',
          onComplete: () => {
            setQuoteIndex((prev) =>
              typeof targetIdx === 'number' ? targetIdx : (prev + 1) % richQuotes.length
            );
          }
        });
      } else {
        setQuoteIndex((prev) =>
          typeof targetIdx === 'number' ? targetIdx : (prev + 1) % richQuotes.length
        );
      }
    },
    [motionPaused, richQuotes.length]
  );

  // Automatic contextual quote rotation every 6.8 seconds
  useEffect(() => {
    if (motionPaused) return;
    const timer = window.setInterval(() => {
      cycleToNextQuote();
    }, 6800);
    return () => window.clearInterval(timer);
  }, [motionPaused, cycleToNextQuote]);

  const triggerExitTransition = useCallback(
    (onComplete: () => void) => {
      const shell = shellRef.current;
      if (!shell || motionPaused) {
        onComplete();
        return;
      }
      gsap.to(shell, {
        opacity: 0,
        scale: 0.988,
        filter: 'blur(6px)',
        duration: 0.35,
        ease: 'power2.inOut',
        onComplete
      });
    },
    [motionPaused]
  );

  const isDev = import.meta.env.DEV;

  return (
    <div
      ref={shellRef}
      className="opt404-viewport"
      role="region"
      aria-label={eyebrow || study.statusLine}
    >
      {/* 100% Real-Time Full-Viewport Three.js Prismatic Optical Glass Stage */}
      <React.Suspense fallback={null}>
        <OpticalGlassStage code={activeCode} motionPaused={motionPaused} fullViewport={true}/>
      </React.Suspense>

      {/* Top Architectural Studio Framing Bar */}
      <header className="opt404-topbar">
        <div className="opt404-brand-group">
          {onBrandClick ? (
            <button
              type="button"
              onClick={() => triggerExitTransition(onBrandClick)}
              className="opt404-brand-mark"
              aria-label="Return to Abhradeep Pal portfolio home"
            >
              AP.
            </button>
          ) : (
            <a
              href="/"
              className="opt404-brand-mark"
              aria-label="Return to Abhradeep Pal portfolio home"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  triggerExitTransition(() => window.location.assign('/'));
                }
              }}
            >
              AP.
            </a>
          )}
          <span className="opt404-brand-divider" aria-hidden="true" />
          <span className="opt404-brand-subtitle">ABHRADEEP PAL - OPTICAL ARCHIVE</span>
        </div>

        <div className="opt404-topbar-right">
          <span className="opt404-coordinate-tag">{study.headerLabel}</span>
          <span className="opt404-brand-divider" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setMotionPaused((prev) => !prev)}
            className="opt404-motion-btn"
            aria-pressed={motionPaused}
          >
            {motionPaused ? 'RESUME MOTION' : 'PAUSE MOTION'}
          </button>
        </div>
      </header>

      {/* Bottom Asymmetric Editorial Composition */}
      <main className="opt404-bottom-grid">
        <div className="opt404-narrative-col">
          <div className="opt404-kicker-row">
            <span className="opt404-kicker-dot" aria-hidden="true" />
            <span className="opt404-kicker-label">{study.kickerLabel}</span>
          </div>

          <h1
            ref={quoteHeadingRef}
            className="opt404-quote-title"
            aria-live="polite"
          >
            {quoteWords.map((word, idx) => {
              const isLastWord = idx === quoteWords.length - 1;
              return (
                <span
                  key={`${activeCode}-${quoteIndex}-${idx}`}
                  className={`opt404-quote-word ${isLastWord ? 'is-amber-tail' : ''}`}
                >
                  {word}
                  {!isLastWord ? '\u00A0' : ''}
                </span>
              );
            })}
          </h1>

          <p ref={quoteSublineRef} className="opt404-quote-subline">
            {activeEntry.subline.split('\n').map((line, i) => (
              <React.Fragment key={i}>
                {line}
                {i === 0 && <br />}
              </React.Fragment>
            ))}
          </p>

          {children}

          {isDev && diagnostics && (
            <details className="optical-dev-diagnostics">
              <summary>Diagnostic trace</summary>
              <pre>{diagnostics}</pre>
            </details>
          )}

          <div
            className="opt404-quote-chapter-bar"
            role="tablist"
            aria-label="Optical reflections"
          >
            {richQuotes.map((item, idx) => {
              const active = idx === quoteIndex % richQuotes.length;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Reflection ${item.id}`}
                  onClick={() => {
                    if (!active) cycleToNextQuote(idx);
                  }}
                  className={`opt404-chapter-tick ${active ? 'is-active' : ''}`}
                >
                  <span>{item.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="opt404-recovery-col">
          <div className="opt404-actions-group">
            {actions.map((action, index) => (
              <MagneticPillAction
                key={`${action.label}-${index}`}
                action={action}
                motionPaused={motionPaused}
                onTriggerExit={triggerExitTransition}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
