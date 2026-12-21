/**
 * Editorial Recovery Message Engine for Apple-Inspired Optical-Glass Fallback States
 * Keeps tone calm, refined, human-written, and avoids consecutive repetitions.
 */

export type FallbackMessageCategory =
  | 'notFound'
  | 'offline'
  | 'error'
  | 'wrappedError'
  | 'apiFailure'
  | 'maintenance'
  | 'slowConnection'
  | 'webglFallback'
  | 'reconnected';

export interface FallbackCopyEntry {
  heading: string;
  body: string;
  quip: string;
}

const MESSAGE_LIBRARY: Record<FallbackMessageCategory, FallbackCopyEntry[]> = {
  notFound: [
    {
      heading: 'Oops. Wrong dimension.',
      body: 'This route does not match any active page or system module in the portfolio.',
      quip: 'The requested coordinate is outside the indexed architecture. Use a verified entry point below to continue.'
    },
    {
      heading: 'Oops. Wrong dimension.',
      body: 'This page appears to have moved or wandered off the blueprint.',
      quip: 'Return to the main portfolio or jump directly to Selected Engineering Work below.'
    },
    {
      heading: 'Oops. Wrong dimension.',
      body: 'The requested URL is not mapped in this edition of the portfolio.',
      quip: 'A direct route back to the main engineering chapters is ready below.'
    }
  ],
  offline: [
    {
      heading: 'Signal interrupted.',
      body: 'Your network connection appears to be offline.',
      quip: 'Cached portfolio sections remain available locally while your connection restores.'
    },
    {
      heading: 'Signal interrupted.',
      body: 'Your connection stepped away for a moment.',
      quip: 'Anything already cached is still right here while we wait for the network signal.'
    },
    {
      heading: 'Signal interrupted.',
      body: 'We cannot reach the network right now.',
      quip: 'As soon as connectivity returns, live telemetry and interactive modules will resume automatically.'
    }
  ],
  error: [
    {
      heading: 'A tiny technical hiccup.',
      body: 'An unexpected runtime exception occurred while rendering this view.',
      quip: 'The optical recovery boundary isolated the fault so your session state stays intact.'
    },
    {
      heading: 'A tiny technical hiccup.',
      body: 'An unexpected snag interrupted this module, so we paused to keep things clean.',
      quip: 'A quick retry usually settles everything right back into place.'
    },
    {
      heading: 'A tiny technical hiccup.',
      body: 'A component encountered an unexpected state. Nothing you did.',
      quip: 'Reset this view below or return directly to the main portfolio.'
    }
  ],
  wrappedError: [
    {
      heading: 'A little wrinkle in time.',
      body: '2026 Career Wrapped encountered an unexpected snag while loading.',
      quip: 'Recalibrating the 2026 story reel—the main portfolio remains completely unaffected.'
    },
    {
      heading: 'A little wrinkle in time.',
      body: 'The interactive Wrapped chapter paused for a moment.',
      quip: 'Retry below to jump right back into 2026, or step back to the main portfolio.'
    }
  ],
  apiFailure: [
    {
      heading: 'Upstream feed unavailable.',
      body: 'A live external telemetry service is temporarily unreachable.',
      quip: 'Serving verified cached snapshot—no fabricated numbers are ever displayed.'
    },
    {
      heading: 'Upstream feed unavailable.',
      body: 'Live external statistics are taking a short break right now.',
      quip: 'Everything else on the portfolio works normally while we retry the upstream API.'
    },
    {
      heading: 'Upstream feed unavailable.',
      body: 'The upstream telemetry endpoint did not respond within the timeout window.',
      quip: 'Verified cached metrics remain visible until the next synchronization cycle.'
    }
  ],
  maintenance: [
    {
      heading: 'Scheduled system calibration.',
      body: 'The portfolio is undergoing a scheduled architecture and telemetry update.',
      quip: 'Core modules are being calibrated and will return online shortly.'
    },
    {
      heading: 'Scheduled system calibration.',
      body: 'Refining systems and deploying fresh engineering updates backstage.',
      quip: 'Thanks for stopping by—everything will be back online shortly.'
    }
  ],
  slowConnection: [
    {
      heading: 'Good things take a little time.',
      body: 'This connection is taking the scenic route today.',
      quip: 'Still synchronizing fresh data—you can keep exploring what is already loaded.'
    },
    {
      heading: 'Good things take a little time.',
      body: 'Still pulling fresh telemetry across a high-latency link.',
      quip: 'Hang tight for a moment, or carry on browsing uninterrupted.'
    }
  ],
  webglFallback: [
    {
      heading: 'Less graphics. Same story.',
      body: "Your device couldn't initialize the full 3D context, so we activated the optical 2D stage.",
      quip: 'Every 2026 milestone, chapter, and verified credential is available in full fidelity.'
    },
    {
      heading: 'Less graphics. Same story.',
      body: 'Hardware 3D rendering stepped aside, so the lightweight editorial stage is active.',
      quip: 'Every 2026 milestone, chapter, and achievement is right here.'
    }
  ],
  reconnected: [
    {
      heading: 'Signal restored.',
      body: 'Connection restored. Your place is right where you left it.',
      quip: 'Live telemetry and interactive features are synchronized again.'
    },
    {
      heading: 'Signal restored.',
      body: 'Network signal is back online without missing a beat.',
      quip: 'No need to reload—you can pick up right where you left off.'
    }
  ]
};

const STORAGE_KEY = 'ap_optical_recovery_msg_history_v2';

function readHistory(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function writeHistory(history: Record<string, number>): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Selects a message for the given category without repeating the previous selection.
 */
export function selectFallbackMessage(category: FallbackMessageCategory): FallbackCopyEntry {
  const pool = MESSAGE_LIBRARY[category];
  if (!pool || pool.length === 0) {
    return {
      heading: 'A tiny technical hiccup.',
      body: 'An unexpected state occurred. Please try again.',
      quip: 'Optical recovery guard is on standby.'
    };
  }
  if (pool.length === 1) {
    return pool[0];
  }

  const history = readHistory();
  const lastIndex = typeof history[category] === 'number' ? history[category] : -1;

  const candidates = pool
    .map((_, idx) => idx)
    .filter((idx) => idx !== lastIndex);

  const chosenIndex = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
  history[category] = chosenIndex;
  writeHistory(history);

  return pool[chosenIndex];
}
