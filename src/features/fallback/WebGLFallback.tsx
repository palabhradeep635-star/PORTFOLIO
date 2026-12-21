import React, { useMemo, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { selectFallbackMessage } from './fallbackMessages';
import './fallback.css';

export interface WebGLFallbackNoticeProps {
  visible: boolean;
  reason?: 'unsupported' | 'context-lost' | 'init-failed';
}

export const WebGLFallbackNotice: React.FC<WebGLFallbackNoticeProps> = ({
  visible,
  reason = 'unsupported'
}) => {
  const [dismissed, setDismissed] = useState(false);
  const copy = useMemo(() => selectFallbackMessage('webglFallback'), []);

  if (!visible || dismissed) return null;

  return (
    <div
      className="fallback-floating-toast toast-wrapped !bottom-24 sm:!bottom-24"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-3.5">
        <div className="optical-lens-pip" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#ff8a4c] inline-flex items-center gap-1.5">
              <Sparkles size={11} />
              <span>
                {reason === 'context-lost' ? '2D Optical Stage' : 'Optimized 2D Stage'}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="p-1 rounded-full text-[#f4efe8]/70 hover:text-[#f4efe8] cursor-pointer"
              aria-label="Dismiss 2D mode notice"
            >
              <X size={14} />
            </button>
          </div>
          <p className="font-serif italic text-base text-[#f4efe8] mt-0.5 leading-snug">
            {copy.heading}
          </p>
          <p className="text-xs text-[#f4efe8]/70 mt-1 leading-relaxed">
            {copy.body}
          </p>
        </div>
      </div>
    </div>
  );
};

export interface Wrapped2DFallbackBackdropProps {
  activeChapterIndex: number;
  show2027: boolean;
  className?: string;
}

export const Wrapped2DFallbackBackdrop: React.FC<Wrapped2DFallbackBackdropProps> = ({
  activeChapterIndex,
  show2027,
  className = ''
}) => {
  const rotDeg = ((activeChapterIndex % 9) - 4) * 5;
  const ringScale = 0.92 + (activeChapterIndex % 3) * 0.08;

  return (
    <div
      className={`w-full h-full flex items-center justify-center relative overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <div
        className="absolute w-[min(640px,86vw)] h-[min(640px,86vw)] rounded-full border-2 border-[#D9F94C]/30 transition-transform duration-700 ease-out"
        style={{
          transform: `rotate(${rotDeg * 2}deg) scale(${ringScale})`
        }}
      />
      <div
        className="absolute w-[min(480px,68vw)] h-[min(480px,68vw)] rounded-full border-2 border-[#FF6937]/35 transition-transform duration-700 ease-out"
        style={{
          transform: `rotate(${-rotDeg * 2.5}deg) scale(${1.05 - (activeChapterIndex % 2) * 0.06})`
        }}
      />
      <div
        className="w-font-display font-black text-[clamp(4.5rem,16vw,13.5rem)] tracking-[-0.06em] w-extruded-num-lime opacity-80 transition-transform duration-700 ease-out"
        style={{
          transform: `perspective(900px) rotateY(${rotDeg}deg) rotateX(${Math.abs(rotDeg) * 0.35}deg)`
        }}
      >
        {show2027 ? '2027' : '2026'}
      </div>
    </div>
  );
};
