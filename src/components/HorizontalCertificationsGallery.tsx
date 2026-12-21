import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../constants';
import { computeNextCardSnapTarget } from '../utils/cardAutoScroll';

gsap.registerPlugin(ScrollTrigger);

export type IssuerLogoType =
  | 'microsoft'
  | 'azure'
  | 'vanderbilt'
  | 'bits'
  | 'cu'
  | 'hackerrank';

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialNote: string;
  verifyLabel: string;
  verifyUrl: string;
  logoType: IssuerLogoType;
}

const LINKEDIN_CERTS_URL =
  'https://www.linkedin.com/in/abhradeep-pal-14ab8637a/details/certifications/';

export const VERIFIED_CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'ms-ai-900',
    title: 'Microsoft Certified: Azure AI Fundamentals (AI-900)',
    issuer: 'Microsoft',
    issueDate: 'Issued 2026',
    credentialNote: 'Exam AI-900 · Cloud AI, Computer Vision & NLP Workloads',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'microsoft',
  },
  {
    id: 'ms-az-900',
    title: 'Microsoft Certified: Azure Fundamentals (AZ-900)',
    issuer: 'Microsoft',
    issueDate: 'Issued May 19, 2026',
    credentialNote: 'Exam AZ-900 · Score 742 · Cloud Architecture & Governance',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'microsoft',
  },
  {
    id: 'ms-genai-azure',
    title: 'Fundamentals of Generative AI & Azure OpenAI Service',
    issuer: 'Microsoft Azure',
    issueDate: 'Issued 2026',
    credentialNote: 'Microsoft Learn · Transformer Models & Prompt Safety',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'azure',
  },
  {
    id: 'ms-cv-azure',
    title: 'Computer Vision Solutions with Azure AI Vision',
    issuer: 'Microsoft Azure',
    issueDate: 'Issued 2026',
    credentialNote: 'Microsoft Learn · Image Classification & Object Detection',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'azure',
  },
  {
    id: 'ms-nlp-azure',
    title: 'Natural Language Processing with Azure AI Language',
    issuer: 'Microsoft Azure',
    issueDate: 'Issued 2026',
    credentialNote: 'Microsoft Learn · Semantic Analysis & Entity Extraction',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'azure',
  },
  {
    id: 'ms-mlops-responsible-ai',
    title: 'Machine Learning Operations & Responsible AI Principles',
    issuer: 'Microsoft',
    issueDate: 'Issued 2026',
    credentialNote: 'Microsoft Learn · Automated ML & Model Governance',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'microsoft',
  },
  {
    id: 'ms-cloud-security',
    title: 'Azure Cloud Security, Identity & Zero-Trust Governance',
    issuer: 'Microsoft Azure',
    issueDate: 'Issued May 2026',
    credentialNote: 'Microsoft Learn · Microsoft Entra ID & Defense-in-Depth',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'azure',
  },
  {
    id: 'vanderbilt-prompt-eng',
    title: 'Prompt Engineering for ChatGPT & Large Language Models',
    issuer: 'Vanderbilt University',
    issueDate: 'Issued 2026',
    credentialNote: 'Coursera · LLM Reasoning Patterns & System Design',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'vanderbilt',
  },
  {
    id: 'vanderbilt-genai-agents',
    title: 'Generative AI Foundations & Autonomous Agent Workflows',
    issuer: 'Vanderbilt University',
    issueDate: 'Issued 2026',
    credentialNote: 'Coursera · Structured Output & Multi-Step Verification',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'vanderbilt',
  },
  {
    id: 'bits-api-cloud',
    title: 'API Architecture, Cloud Integration & Telemetry Systems',
    issuer: 'BITS Pilani',
    issueDate: 'Issued 2026',
    credentialNote: 'BITS Pilani · RESTful Services & Distributed Data Flows',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'bits',
  },
  {
    id: 'bits-data-science',
    title: 'Foundations of Data Science & Statistical Computing',
    issuer: 'BITS Pilani',
    issueDate: 'Issued 2026',
    credentialNote: 'BITS Pilani · Quantitative Modeling & Feature Engineering',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'bits',
  },
  {
    id: 'cu-patent-wardrobe',
    title: 'Smart Wardrobe Automation Architecture (Patent Filing)',
    issuer: 'Chandigarh University',
    issueDate: 'Issued 2026',
    credentialNote: 'CU IP Cell · ESP32 + MicroPython + RFID Patent Milestone',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'cu',
  },
  {
    id: 'hr-problem-solving',
    title: 'Problem Solving (Data Structures & Algorithms)',
    issuer: 'HackerRank',
    issueDate: 'Issued 2026',
    credentialNote: '@25BAI70056 · Verified Algorithmic Problem Solving',
    verifyLabel: 'Verify on HackerRank',
    verifyUrl: PROFILE.hackerrank,
    logoType: 'hackerrank',
  },
  {
    id: 'hr-java-oop',
    title: 'Java Programming & Object-Oriented Systems',
    issuer: 'HackerRank',
    issueDate: 'Issued 2026',
    credentialNote: '@25BAI70056 · 3★ Java Badge · Collections & Generics',
    verifyLabel: 'Verify on HackerRank',
    verifyUrl: PROFILE.hackerrank,
    logoType: 'hackerrank',
  },
  {
    id: 'hr-c-systems',
    title: 'C Programming & Low-Level Memory Management',
    issuer: 'HackerRank',
    issueDate: 'Issued 2025',
    credentialNote: '@25BAI70056 · 3★ C Language Badge · Pointers & Structs',
    verifyLabel: 'Verify on HackerRank',
    verifyUrl: PROFILE.hackerrank,
    logoType: 'hackerrank',
  },
  {
    id: 'hr-30-days-code',
    title: '30 Days of Code — Algorithmic Mastery Track',
    issuer: 'HackerRank',
    issueDate: 'Issued 2026',
    credentialNote: '@25BAI70056 · 4★ Gold Badge · 30/30 Challenges Solved',
    verifyLabel: 'Verify on HackerRank',
    verifyUrl: PROFILE.hackerrank,
    logoType: 'hackerrank',
  },
  {
    id: 'cu-deep-learning-cv',
    title: 'Deep Learning & Computer Vision (EfficientNet-B3 Track)',
    issuer: 'Chandigarh University',
    issueDate: 'Issued 2026',
    credentialNote: 'CSE (AI & ML) · 54,306-Image PlantVillage Research',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'cu',
  },
  {
    id: 'cu-embedded-iot',
    title: 'Embedded IoT Telemetry & Microcontroller Interfacing',
    issuer: 'Chandigarh University',
    issueDate: 'Issued 2025',
    credentialNote: 'Intelligent Systems Lab · ESP32, Arduino & Ubidots',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'cu',
  },
  {
    id: 'cu-dbms-sql',
    title: 'Relational Database Systems & Normalized SQL Schemas',
    issuer: 'Chandigarh University',
    issueDate: 'Issued 2026',
    credentialNote: 'DBMS Track · PostgreSQL, Supabase & ACID Architecture',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'cu',
  },
  {
    id: 'cu-social-internship',
    title: 'Social Internship & Red Cross Community Fieldwork',
    issuer: 'Chandigarh University',
    issueDate: 'Issued Summer 2026',
    credentialNote: '60 Verified Hours · Rural Immersion & Civic Engineering',
    verifyLabel: 'Verify credential',
    verifyUrl: LINKEDIN_CERTS_URL,
    logoType: 'cu',
  },
];

/**
 * Returns the authentic official local brand SVG path if available.
 * If an official logo is unavailable for an academic institution, returns null
 * so the card displays the institution brand name instead of an invented icon.
 */
function getOfficialIssuerLogoSrc(type: IssuerLogoType): { src: string; alt: string } | null {
  switch (type) {
    case 'microsoft':
      return { src: '/assets/brands/microsoft.svg', alt: 'Microsoft' };
    case 'azure':
      return { src: '/assets/brands/azure.svg', alt: 'Microsoft Azure' };
    case 'hackerrank':
      return { src: '/assets/brands/hackerrank.svg', alt: 'HackerRank' };
    default:
      return null;
  }
}

export const HorizontalCertificationsGallery: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const autoScrollStateRef = useRef<{
    dir: 1 | -1;
    resumeAt: number;
    isInView: boolean;
    isHovered: boolean;
    isFocused: boolean;
    isInteracting: boolean;
  }>({
    dir: 1,
    resumeAt: 0,
    isInView: false,
    isHovered: false,
    isFocused: false,
    isInteracting: false,
  });

  const getCertCardOffsets = useCallback((track: HTMLDivElement): number[] => {
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.hz-cert-card'));
    if (cards.length === 0) return [];
    const baseLeft = cards[0].offsetLeft;
    return cards.map((card) => card.offsetLeft - baseLeft);
  }, []);

  const pauseAutoScrollBriefly = useCallback((delayMs = 3600) => {
    autoScrollStateRef.current.resumeAt = performance.now() + delayMs;
  }, []);

  const updateScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const current = el.scrollLeft;
    const ratio = Math.min(1, Math.max(0, current / maxScroll));
    setScrollProgress(ratio);
    setCanScrollLeft(current > 6);
    setCanScrollRight(current < maxScroll - 6);
  }, []);

  useEffect(() => {
    updateScrollMetrics();
    window.addEventListener('resize', updateScrollMetrics, { passive: true });
    return () => window.removeEventListener('resize', updateScrollMetrics);
  }, [updateScrollMetrics]);

  // Subtle one-time GSAP staggered entrance animation
  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cert-header-reveal',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 84%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.hz-cert-card',
        { y: 26, rotateX: 5, transformPerspective: 900, opacity: 0 },
        {
          y: 0,
          rotateX: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: container,
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, container);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const track = scrollRef.current;
    if (!track || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    const s = autoScrollStateRef.current;
    const CARD_DWELL_MS = 3000;

    const stepToNextCard = () => {
      if (
        reducedMotion ||
        document.hidden ||
        !s.isInView ||
        s.isHovered ||
        s.isFocused ||
        s.isInteracting ||
        dragStateRef.current.isDown ||
        performance.now() < s.resumeAt
      ) {
        return;
      }

      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 4) return;

      const offsets = getCertCardOffsets(track);
      if (offsets.length === 0) return;

      const step = computeNextCardSnapTarget(track.scrollLeft, offsets, maxScroll, 1);
      if (!step) return;

      track.scrollTo({ left: step.targetScrollLeft, behavior: 'smooth' });
    };

    const intervalId = window.setInterval(stepToNextCard, CARD_DWELL_MS);

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              s.isInView = entry.isIntersecting;
            },
            { threshold: 0.15 }
          )
        : null;

    if (observer) {
      observer.observe(track);
    } else {
      s.isInView = true;
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        s.isHovered = true;
      }
    };

    const handlePointerLeave = () => {
      s.isHovered = false;
      s.resumeAt = Math.max(s.resumeAt, performance.now() + 1400);
    };

    const handleTouchStart = () => {
      s.isInteracting = true;
    };

    const handleTouchEnd = () => {
      s.isInteracting = false;
      pauseAutoScrollBriefly(3600);
    };

    const handleWheel = () => {
      pauseAutoScrollBriefly(3600);
    };

    const handleFocusIn = () => {
      s.isFocused = true;
    };

    const handleFocusOut = (e: FocusEvent) => {
      if (!track.contains(e.relatedTarget as Node | null)) {
        s.isFocused = false;
        s.resumeAt = Math.max(s.resumeAt, performance.now() + 1800);
      }
    };

    motionQuery.addEventListener?.('change', handleMotionChange);
    track.addEventListener('pointerenter', handlePointerEnter);
    track.addEventListener('pointerleave', handlePointerLeave);
    track.addEventListener('touchstart', handleTouchStart, { passive: true });
    track.addEventListener('touchend', handleTouchEnd, { passive: true });
    track.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    track.addEventListener('wheel', handleWheel, { passive: true });
    track.addEventListener('focusin', handleFocusIn);
    track.addEventListener('focusout', handleFocusOut);

    return () => {
      window.clearInterval(intervalId);
      observer?.disconnect();
      motionQuery.removeEventListener?.('change', handleMotionChange);
      track.removeEventListener('pointerenter', handlePointerEnter);
      track.removeEventListener('pointerleave', handlePointerLeave);
      track.removeEventListener('touchstart', handleTouchStart);
      track.removeEventListener('touchend', handleTouchEnd);
      track.removeEventListener('touchcancel', handleTouchEnd);
      track.removeEventListener('wheel', handleWheel);
      track.removeEventListener('focusin', handleFocusIn);
      track.removeEventListener('focusout', handleFocusOut);
    };
  }, [getCertCardOffsets, pauseAutoScrollBriefly]);

  const scrollByCards = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    pauseAutoScrollBriefly(4200);
    autoScrollStateRef.current.dir = dir;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const offsets = getCertCardOffsets(el);
    const step = computeNextCardSnapTarget(el.scrollLeft, offsets, maxScroll, dir);
    if (step) {
      el.scrollTo({ left: step.targetScrollLeft, behavior: 'smooth' });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByCards(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByCards(-1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return; // let native touch swipe handle mobile
    if ((e.target as HTMLElement).closest('a, button')) return;
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
    autoScrollStateRef.current.isInteracting = true;
    el.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) return;
    const el = scrollRef.current;
    if (!el) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 4) {
      dragStateRef.current.moved = true;
    }
    el.scrollLeft = dragStateRef.current.scrollLeft - dx * 1.15;
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) return;
    dragStateRef.current.isDown = false;
    setIsDragging(false);
    autoScrollStateRef.current.isInteracting = false;
    pauseAutoScrollBriefly(2400);
    const el = scrollRef.current;
    if (el && el.hasPointerCapture?.(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div ref={sectionRef} id="certifications" className="hz-certs-block">
      {/* Header Row: 01 — Certifications | 20 credentials. Always learning. */}
      <div className="cert-header-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="eyebrow">
            <span className="rule" />
            <span>Certifications</span>
          </div>
          <h2 className="subdisplay !mt-1">
            20 credentials. <em>Always learning.</em>
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-end">
          <div className="hz-nav-arrows">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              disabled={!canScrollLeft}
              className="hz-arrow-btn is-dark disabled:opacity-35 disabled:pointer-events-none"
              aria-label="Scroll to previous certification"
            >
              <ArrowLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              disabled={!canScrollRight}
              className="hz-arrow-btn is-dark disabled:opacity-35 disabled:pointer-events-none"
              aria-label="Scroll to next certification"
            >
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Gallery Wrapper with Subtle Edge Fading */}
      <div className="hz-certs-viewport">
        <div
          ref={scrollRef}
          onScroll={updateScrollMetrics}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          tabIndex={0}
          role="region"
          aria-label="20 verified certifications horizontal gallery"
          className={`hz-certs-track ${isDragging ? 'is-dragging' : ''}`}
        >
          {VERIFIED_CERTIFICATIONS.map((cert) => {
            const officialLogo = getOfficialIssuerLogoSrc(cert.logoType);
            return (
              <article key={cert.id} className="hz-cert-card liquid-glass-card">
                <div>
                  <div className="hz-cert-card-top">
                    <div className="hz-cert-issuer-wrap">
                      {officialLogo && (
                        <div className="hz-cert-logo-box">
                          <img
                            src={officialLogo.src}
                            alt={officialLogo.alt}
                            width={20}
                            height={20}
                            loading="lazy"
                            decoding="async"
                            className="w-5 h-5 object-contain shrink-0 select-none"
                          />
                        </div>
                      )}
                      <div>
                        <div className="hz-cert-issuer">{cert.issuer}</div>
                        <div className="hz-cert-date">{cert.issueDate}</div>
                      </div>
                    </div>
                  </div>

                  <h3 className="hz-cert-title">{cert.title}</h3>
                </div>

                <div className="hz-cert-footer">
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hz-cert-link"
                    onClick={(e) => {
                      if (dragStateRef.current.moved) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <span>{cert.verifyLabel}</span>
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Discreet Horizontal Progress Indicator */}
      <div className="mt-4 flex items-center justify-between gap-4">
        <div
          className="h-[2px] flex-1 rounded-full bg-[#2e2a24] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#ff4f2e] rounded-full transition-transform duration-150 ease-out origin-left"
            style={{
              transform: `scaleX(${Math.max(0.08, scrollProgress)})`,
            }}
          />
        </div>
        <span className="text-xs font-medium text-[#9e978b] tabular-nums shrink-0">
          {Math.min(
            VERIFIED_CERTIFICATIONS.length,
            Math.max(1, Math.round(scrollProgress * (VERIFIED_CERTIFICATIONS.length - 2)) + 2)
          )}{' '}
          / {VERIFIED_CERTIFICATIONS.length}
        </span>
      </div>
    </div>
  );
};
