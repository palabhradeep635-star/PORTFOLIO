import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PortfolioLoader } from '../../../loading/PortfolioLoader';

interface WrappedPageProps {
  onExitToPortfolio: () => void;
  playEntryTransition?: boolean;
}

const EDITORIAL_WRAPPED_HTML_PATH =
  '/assets/aistudio/career-wrapped-2026-credentials_d34dbf42.html';

export const WrappedPage: React.FC<WrappedPageProps> = ({
  onExitToPortfolio
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [loaderCompleted, setLoaderCompleted] = useState(false);
  const startedPlaybackRef = useRef(false);

  // Ensure document title reflects Career Wrapped 2026
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'career wrapped-2026 — Abhradeep Pal';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  // Post message helper to synchronize Scene 01 playback inside the embedded HTML
  const postToWrappedIframe = useCallback(
    (type: 'WRAPPED_2026_HOLD' | 'WRAPPED_2026_START') => {
      try {
        const targetOrigin = window.location.origin;
        if (targetOrigin && targetOrigin !== 'null') {
          iframeRef.current?.contentWindow?.postMessage({ type }, targetOrigin);
        }
      } catch {
        // Ignore cross-frame messaging errors
      }
    },
    []
  );

  // Listen for the × (#exit) button message from inside career-wrapped-2026-credentials_d34dbf42.html
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!iframeRef.current?.contentWindow || event.source !== iframeRef.current.contentWindow) {
        return;
      }
      if (
        event.data &&
        typeof event.data === 'object' &&
        event.data.type === 'WRAPPED_2026_EXIT'
      ) {
        onExitToPortfolio();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onExitToPortfolio]);

  // Fallback Escape key handler on outer window once loader has finished
  useEffect(() => {
    if (!loaderCompleted) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onExitToPortfolio();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loaderCompleted, onExitToPortfolio]);

  const handleLoaderExitStart = useCallback(() => {
    if (startedPlaybackRef.current) return;
    startedPlaybackRef.current = true;
    postToWrappedIframe('WRAPPED_2026_START');
  }, [postToWrappedIframe]);

  const handleLoaderComplete = useCallback(() => {
    setLoaderCompleted(true);
    if (!startedPlaybackRef.current) {
      startedPlaybackRef.current = true;
      postToWrappedIframe('WRAPPED_2026_START');
    }
    try {
      iframeRef.current?.focus();
      iframeRef.current?.contentWindow?.focus();
    } catch {
      // Ignore focus restrictions
    }
  }, [postToWrappedIframe]);

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#bdb4f4] select-none z-50">
      {/* Full-viewport embedded Career Wrapped 2026 Editorial HTML experience */}
      <iframe
        ref={iframeRef}
        src={EDITORIAL_WRAPPED_HTML_PATH}
        title="Abhradeep Pal — career wrapped-2026"
        className="w-full h-full border-0 block bg-[#bdb4f4]"
        allow="clipboard-write; web-share"
        onLoad={() => {
          setIframeLoaded(true);
          if (!startedPlaybackRef.current) {
            postToWrappedIframe('WRAPPED_2026_HOLD');
          }
        }}
      />

      {/* Wrapped Greetings Loading Screen using the campaign greetings from loadingMessages.ts */}
      {!loaderCompleted && (
        <PortfolioLoader
          variant="wrapped"
          externalReady={iframeLoaded}
          onExitStart={handleLoaderExitStart}
          onComplete={handleLoaderComplete}
        />
      )}
    </div>
  );
};

export default WrappedPage;
