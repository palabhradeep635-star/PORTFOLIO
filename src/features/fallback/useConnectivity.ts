import { useCallback, useEffect, useRef, useState } from 'react';

export interface ConnectivityState {
  isOnline: boolean;
  isChecking: boolean;
  justReconnected: boolean;
  offlineOverlayDismissed: boolean;
  checkConnection: () => Promise<boolean>;
  dismissOfflineOverlay: () => void;
  dismissReconnectedToast: () => void;
}

/**
 * Monitors real browser online/offline state and verifies genuine connectivity
 * via a lightweight same-origin probe without triggering reload loops.
 */
export function useConnectivity(): ConnectivityState {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [justReconnected, setJustReconnected] = useState<boolean>(false);
  const [offlineOverlayDismissed, setOfflineOverlayDismissed] = useState<boolean>(false);

  const wasOfflineRef = useRef<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const toastTimerRef = useRef<number | null>(null);

  const triggerReconnectedToast = useCallback(() => {
    setJustReconnected(true);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setJustReconnected(false);
    }, 4500);
  }, []);

  const checkConnection = useCallback(async (): Promise<boolean> => {
    setIsChecking(true);
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(`/api/health?ping=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal
        });
        window.clearTimeout(timeout);
        if (res.ok || res.status === 404) {
          setIsOnline(true);
          if (wasOfflineRef.current) {
            wasOfflineRef.current = false;
            setOfflineOverlayDismissed(false);
            triggerReconnectedToast();
          }
          return true;
        }
      } catch {
        window.clearTimeout(timeout);
      }

      // Secondary probe against static offline asset if API route is unavailable on static host
      try {
        const staticRes = await fetch(`/APPLOGOV4.png?ping=${Date.now()}`, {
          method: 'HEAD',
          cache: 'no-store'
        });
        if (staticRes.ok) {
          setIsOnline(true);
          if (wasOfflineRef.current) {
            wasOfflineRef.current = false;
            setOfflineOverlayDismissed(false);
            triggerReconnectedToast();
          }
          return true;
        }
      } catch {
        // genuinely offline
      }

      setIsOnline(false);
      wasOfflineRef.current = true;
      return false;
    } finally {
      setIsChecking(false);
    }
  }, [triggerReconnectedToast]);

  useEffect(() => {
    const handleOffline = () => {
      wasOfflineRef.current = true;
      setIsOnline(false);
      setJustReconnected(false);
      setOfflineOverlayDismissed(false);
    };

    const handleOnline = () => {
      setIsOnline(true);
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        setOfflineOverlayDismissed(false);
        triggerReconnectedToast();
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [triggerReconnectedToast]);

  return {
    isOnline,
    isChecking,
    justReconnected,
    offlineOverlayDismissed,
    checkConnection,
    dismissOfflineOverlay: () => setOfflineOverlayDismissed(true),
    dismissReconnectedToast: () => setJustReconnected(false)
  };
}
