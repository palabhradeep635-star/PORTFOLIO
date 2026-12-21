import React, { useMemo } from 'react';
import { RefreshCw, WifiOff, X } from 'lucide-react';
import { FallbackLayout } from './FallbackLayout';
import { selectFallbackMessage } from './fallbackMessages';
import './fallback.css';

export interface OfflinePageProps {
  isChecking?: boolean;
  onRetryConnection: () => void;
  onViewCachedPortfolio?: () => void;
  onReturnHome?: () => void;
  theme?: 'light' | 'dark' | 'wrapped';
}

export const OfflinePage: React.FC<OfflinePageProps> = ({
  isChecking = false,
  onRetryConnection,
  onViewCachedPortfolio,
  onReturnHome
}) => {
  return (
    <FallbackLayout
      variant="offline"
      opticalCode="OFFLINE"
      theme="dark"
      codeIdentifier="OFFLINE · CONNECTION UNAVAILABLE"
      eyebrow="Connection unavailable"
      heading="Beyond the reach of the signal."
      message=""
      onBrandClick={onReturnHome}
      actions={[
        {
          label: isChecking ? 'Checking signal…' : 'Try reconnecting',
          onClick: onRetryConnection,
          variant: 'primary',
          disabled: isChecking
        },
        ...(onViewCachedPortfolio
          ? [
              {
                label: 'View cached page',
                onClick: onViewCachedPortfolio,
                variant: 'secondary' as const
              }
            ]
          : []),
        {
          label: 'Return home',
          onClick: onReturnHome,
          href: onReturnHome ? undefined : '/',
          variant: 'ghost'
        }
      ]}
    />
  );
};

export interface ConnectivityOverlayProps {
  isOnline: boolean;
  isChecking: boolean;
  justReconnected: boolean;
  offlineOverlayDismissed: boolean;
  onRetryConnection: () => void;
  onViewCachedPortfolio: () => void;
  onReturnHome: () => void;
  onDismissReconnected: () => void;
  onOpenFullOfflineView?: () => void;
  isWrapped?: boolean;
}

/**
 * Non-destructive mid-session connectivity companion with minimal optical glass aesthetic.
 */
export const ConnectivityStatusOverlay: React.FC<ConnectivityOverlayProps> = ({
  isOnline,
  isChecking,
  justReconnected,
  offlineOverlayDismissed,
  onRetryConnection,
  onViewCachedPortfolio,
  onReturnHome,
  onDismissReconnected,
  isWrapped = false
}) => {
  const reconnectedCopy = useMemo(() => selectFallbackMessage('reconnected'), []);

  if (!isOnline && !offlineOverlayDismissed) {
    return (
      <div
        className={`fallback-floating-toast ${isWrapped ? 'toast-wrapped' : 'toast-dark'}`}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3.5">
          <div className="optical-lens-pip" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#ff8a4c] inline-flex items-center gap-1.5">
                <WifiOff size={12} />
                <span>Offline / Connection unavailable</span>
              </span>
              <button
                type="button"
                onClick={onViewCachedPortfolio}
                className="p-1 rounded-full opacity-70 hover:opacity-100 cursor-pointer"
                aria-label="Continue browsing cached portfolio"
              >
                <X size={14} />
              </button>
            </div>
            <p className="font-serif italic text-base mt-1 leading-snug text-[#f4efe8]">
              Beyond the reach of the signal.
            </p>
            <p className="text-xs opacity-70 mt-1 leading-relaxed">
              The world is still here. Cached sections remain available while you browse.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-3">
              <button
                type="button"
                onClick={onRetryConnection}
                disabled={isChecking}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f4efe8] border-b border-[#f4efe8]/35 pb-0.5 hover:text-[#ffb888] hover:border-[#ffb888] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={11} className={isChecking ? 'animate-spin' : ''} />
                <span>{isChecking ? 'Checking…' : 'Try reconnecting ↗'}</span>
              </button>
              <button
                type="button"
                onClick={onViewCachedPortfolio}
                className="text-xs text-[#f4efe8]/70 hover:text-[#f4efe8] transition-colors cursor-pointer"
              >
                View cached
              </button>
              <button
                type="button"
                onClick={onReturnHome}
                className="text-xs text-[#f4efe8]/60 hover:text-[#f4efe8] transition-colors cursor-pointer"
              >
                Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isOnline && justReconnected) {
    return (
      <div
        className={`fallback-floating-toast ${isWrapped ? 'toast-wrapped' : 'toast-dark'}`}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3.5">
          <div className="optical-lens-pip" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#ff8a4c]">
                Signal restored
              </span>
              <button
                type="button"
                onClick={onDismissReconnected}
                className="p-1 rounded-full opacity-60 hover:opacity-100 cursor-pointer"
                aria-label="Dismiss reconnection notice"
              >
                <X size={14} />
              </button>
            </div>
            <p className="font-serif italic text-base mt-0.5 leading-snug text-[#f4efe8]">
              {reconnectedCopy.heading}
            </p>
            <p className="text-xs opacity-70 mt-0.5 leading-relaxed">
              {reconnectedCopy.body}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
