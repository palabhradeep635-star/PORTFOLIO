import { useState, useEffect, useRef } from 'react';

const SESSION_WARM_KEY = 'ap_portfolio_session_warm_v1';
const FAILSAFE_TIMEOUT_MS = 550;

export interface LoadingProgressState {
  progressRatio: number | null;
  isIndeterminate: boolean;
  isReady: boolean;
  isFastCachedVisit: boolean;
  phaseLabel: string;
}

export function useLoadingProgress(criticalAssetSrc?: string): LoadingProgressState {
  const initialWarmCheck = useRef<boolean | null>(null);
  if (initialWarmCheck.current === null && typeof window !== 'undefined') {
    let sessionWarm = false;
    try {
      sessionWarm = window.sessionStorage.getItem(SESSION_WARM_KEY) === '1';
    } catch {
      sessionWarm = false;
    }
    const docComplete = document.readyState === 'complete';
    const fontsLoaded =
      typeof document.fonts !== 'undefined' ? document.fonts.status === 'loaded' : true;
    initialWarmCheck.current = sessionWarm && docComplete && fontsLoaded;
  }

  const isFastCachedVisit = Boolean(initialWarmCheck.current);
  const supportsFontApi = typeof document !== 'undefined' && typeof document.fonts !== 'undefined';

  const [completedCount, setCompletedCount] = useState<number>(() => {
    if (typeof document === 'undefined') return 1;
    let count = 0;
    if (document.readyState === 'interactive' || document.readyState === 'complete') {
      count += 1;
    }
    if (supportsFontApi && document.fonts.status === 'loaded') {
      count += 1;
    }
    return count;
  });

  const totalCheckpoints = (supportsFontApi ? 2 : 1) + (criticalAssetSrc ? 1 : 0);
  const [isReady, setIsReady] = useState<boolean>(isFastCachedVisit);
  const [phaseLabel, setPhaseLabel] = useState<string>(
    isFastCachedVisit ? 'Ready' : 'Preparing typography & layout'
  );

  useEffect(() => {
    let cancelled = false;
    const settled = {
      dom: document.readyState === 'interactive' || document.readyState === 'complete',
      fonts: !supportsFontApi || document.fonts.status === 'loaded',
      asset: !criticalAssetSrc
    };

    const syncProgress = () => {
      if (cancelled) return;
      const doneCount =
        (settled.dom ? 1 : 0) +
        (supportsFontApi ? (settled.fonts ? 1 : 0) : 0) +
        (criticalAssetSrc ? (settled.asset ? 1 : 0) : 0);

      setCompletedCount(doneCount);

      if (!settled.fonts) {
        setPhaseLabel('Loading editorial typography');
      } else if (!settled.asset) {
        setPhaseLabel('Preparing visual canvas');
      } else {
        setPhaseLabel('Ready');
      }

      if (settled.dom && settled.fonts && settled.asset) {
        try {
          window.sessionStorage.setItem(SESSION_WARM_KEY, '1');
        } catch {
          // Ignore storage errors
        }
        setIsReady(true);
      }
    };

    syncProgress();

    const onDomReady = () => {
      settled.dom = true;
      syncProgress();
    };
    if (!settled.dom) {
      window.addEventListener('DOMContentLoaded', onDomReady, { once: true });
      window.addEventListener('load', onDomReady, { once: true });
    }

    if (supportsFontApi && !settled.fonts) {
      document.fonts.ready
        .then(() => {
          settled.fonts = true;
          syncProgress();
        })
        .catch(() => {
          settled.fonts = true;
          syncProgress();
        });
    }

    if (criticalAssetSrc && !settled.asset) {
      const img = new Image();
      const markAssetSettled = () => {
        settled.asset = true;
        syncProgress();
      };
      img.onload = markAssetSettled;
      img.onerror = markAssetSettled;
      img.src = criticalAssetSrc;
      if (img.complete) {
        markAssetSettled();
      }
    }

    const failSafeTimer = window.setTimeout(() => {
      if (cancelled) return;
      settled.dom = true;
      settled.fonts = true;
      settled.asset = true;
      try {
        window.sessionStorage.setItem(SESSION_WARM_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      setCompletedCount(totalCheckpoints);
      setPhaseLabel('Ready');
      setIsReady(true);
    }, FAILSAFE_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.removeEventListener('DOMContentLoaded', onDomReady);
      window.removeEventListener('load', onDomReady);
      window.clearTimeout(failSafeTimer);
    };
  }, [criticalAssetSrc, supportsFontApi, totalCheckpoints]);

  const isIndeterminate = !supportsFontApi && !criticalAssetSrc;
  const progressRatio = isIndeterminate
    ? null
    : Math.min(1, Math.max(0, completedCount / Math.max(1, totalCheckpoints)));

  return {
    progressRatio,
    isIndeterminate,
    isReady,
    isFastCachedVisit,
    phaseLabel
  };
}
