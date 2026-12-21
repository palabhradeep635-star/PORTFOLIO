import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { CustomCursor } from './components/CustomCursor';
import { ErrorBoundary } from './features/fallback/ErrorBoundary';
import { applyPerformanceTier } from './utils/performanceTier';
import './index.css';

applyPerformanceTier();

// Register lightweight offline service worker cleanly in top-level production, and unregister on dev/preview hosts
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const isIframe = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  const host = window.location.hostname || '';
  const isPreviewHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.run.app');

  if (import.meta.env.DEV || isIframe || isPreviewHost) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        for (const reg of registrations) {
          reg.unregister().catch(() => {});
        }
      })
      .catch(() => {});
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => {
          for (const k of keys) {
            if (k.startsWith('ap-portfolio-')) {
              caches.delete(k).catch(() => {});
            }
          }
        })
        .catch(() => {});
    }
  } else {
    window.addEventListener('load', () => {
      if (window.location.protocol === 'https:') {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
      }
    });
  }
}

const emergencyFallbackEl = document.getElementById('boot-emergency-fallback');
if (emergencyFallbackEl) {
  emergencyFallbackEl.hidden = true;
  emergencyFallbackEl.style.display = 'none';
}
try {
  sessionStorage.removeItem('ap_boot_retry_once');
} catch {
  // ignore storage access issues
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary scope="app">
      <App />
    </ErrorBoundary>
    <CustomCursor />
  </StrictMode>
);
