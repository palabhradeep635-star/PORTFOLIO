import React, { useEffect, useState } from 'react';
import { RefreshCw, ExternalLink, Clock } from 'lucide-react';
import { MAX_BACKOFF_DELAY_MS, formatCachedTimestamp } from './fallbackConfig';
import './fallback.css';

export interface InlineApiFallbackProps {
  serviceName: string;
  onRetry: () => void | Promise<void>;
  isRetrying?: boolean;
  retryAttempt?: number;
  maxRetries?: number;
  cachedAt?: string | null;
  hasCachedData?: boolean;
  profileUrl?: string;
  profileLabel?: string;
  theme?: 'dark' | 'light';
}

export const InlineApiFallback: React.FC<InlineApiFallbackProps> = ({
  serviceName,
  onRetry,
  isRetrying = false,
  retryAttempt = 0,
  maxRetries = 4,
  cachedAt,
  hasCachedData = false,
  profileUrl,
  profileLabel,
  theme = 'dark'
}) => {
  const [cooldownSec, setCooldownSec] = useState<number>(0);

  useEffect(() => {
    if (retryAttempt <= 0) {
      setCooldownSec(0);
      return;
    }
    const backoffMs = Math.min(MAX_BACKOFF_DELAY_MS, 2000 * Math.pow(2, retryAttempt - 1));
    const initialSec = Math.ceil(backoffMs / 1000);
    setCooldownSec(initialSec);

    const interval = window.setInterval(() => {
      setCooldownSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [retryAttempt]);

  const retriesExhausted = retryAttempt >= maxRetries;
  const retryDisabled = isRetrying || cooldownSec > 0 || retriesExhausted;

  if (hasCachedData) {
    return (
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl border ${
          theme === 'light'
            ? 'bg-[#090706] border-[#ff9a5c]/25 text-[#f4efe8]'
            : 'bg-[#070605] border-[#ff9a5c]/20 text-[#f4efe8]'
        }`}
        role="status"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="optical-lens-pip" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium">
              <span>502 / {serviceName} — serving verified cached snapshot</span>
            </div>
            <p className="font-mono text-[11px] opacity-70 flex items-center gap-1.5 mt-0.5">
              <Clock size={11} className="text-[#ff8a4c] shrink-0" />
              <span>Synchronized {formatCachedTimestamp(cachedAt)}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRetry()}
          disabled={retryDisabled}
          className="inline-flex items-center justify-center gap-1.5 text-xs font-mono text-[#f4efe8] border-b border-[#f4efe8]/30 pb-0.5 hover:border-[#ffb888] hover:text-[#ffb888] transition-colors cursor-pointer disabled:opacity-45 shrink-0"
        >
          <RefreshCw size={11} className={isRetrying ? 'animate-spin' : ''} />
          <span>
            {isRetrying
              ? 'Checking…'
              : retriesExhausted
                ? 'Paused'
                : cooldownSec > 0
                  ? `Retry in ${cooldownSec}s`
                  : 'Refresh live ↗'}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`fallback-inline-card ${theme === 'light' ? 'fallback-inline-light' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="optical-lens-pip self-center sm:self-auto" aria-hidden="true" />

        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#ff8a4c]">
            502 / {serviceName} handshake interrupted
          </div>
          <h4 className="font-serif italic text-xl sm:text-2xl tracking-tight mt-1 text-[#f4efe8]">
            Two systems lost their handshake.
          </h4>
          <p className="text-xs text-[#f4efe8]/65 mt-1.5 leading-relaxed max-w-xl">
            The upstream telemetry signal paused between worlds. No synthetic metrics are displayed.
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-5 mt-4">
            <button
              type="button"
              onClick={() => onRetry()}
              disabled={retryDisabled}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f4efe8] border-b border-[#f4efe8]/35 pb-0.5 hover:text-[#ffb888] hover:border-[#ffb888] transition-colors cursor-pointer disabled:opacity-45"
            >
              <RefreshCw size={12} className={isRetrying ? 'animate-spin' : ''} />
              <span>
                {isRetrying
                  ? 'Reconnecting…'
                  : retriesExhausted
                    ? 'Retry limit reached'
                    : cooldownSec > 0
                      ? `Retry in ${cooldownSec}s`
                      : 'Try again ↗'}
              </span>
            </button>

            {profileUrl && (
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#f4efe8]/70 hover:text-[#f4efe8] transition-colors"
              >
                <span>{profileLabel || `Open ${serviceName}`}</span>
                <ExternalLink size={11} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
