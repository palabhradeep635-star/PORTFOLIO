import React from 'react';
import { X } from 'lucide-react';
import './fallback.css';

export interface SlowConnectionBannerProps {
  visible: boolean;
  contextLabel?: string;
  onDismiss?: () => void;
  theme?: 'light' | 'dark' | 'wrapped';
  inline?: boolean;
}

export const SlowConnectionBanner: React.FC<SlowConnectionBannerProps> = ({
  visible,
  contextLabel,
  onDismiss,
  theme = 'dark',
  inline = false
}) => {
  if (!visible) return null;

  if (inline) {
    return (
      <div
        className="flex items-center justify-between gap-3.5 px-4 py-3 rounded-2xl border bg-[#070605] border-[#ff9a5c]/22 text-[#f4efe8]"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="optical-lens-pip" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-serif italic text-sm leading-snug text-[#f4efe8]">
              Some signals take longer to arrive.
            </p>
            <p className="text-xs opacity-70 mt-0.5 leading-relaxed">
              {contextLabel || 'Synchronizing across a high-latency link.'}
            </p>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="p-1.5 rounded-full opacity-65 hover:opacity-100 cursor-pointer shrink-0"
            aria-label="Dismiss slow loading notice"
          >
            <X size={14} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`fallback-floating-toast ${
        theme === 'wrapped' ? 'toast-wrapped' : 'toast-dark'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-3.5">
        <div className="optical-lens-pip" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#ff8a4c]">
              504 / High latency
            </span>
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                className="p-1 rounded-full opacity-65 hover:opacity-100 cursor-pointer"
                aria-label="Dismiss slow connection notice"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <p className="font-serif italic text-base mt-0.5 leading-snug text-[#f4efe8]">
            Some signals take longer to arrive.
          </p>
          <p className="text-xs opacity-70 mt-1 leading-relaxed">
            {contextLabel || 'Still pulling live telemetry. Everything loaded remains interactive.'}
          </p>
        </div>
      </div>
    </div>
  );
};
