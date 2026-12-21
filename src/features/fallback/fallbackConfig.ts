/**
 * Centralized Fallback, Routing & Telemetry Cache Configuration
 */

export type AppRouteMatch = 'portfolio' | 'wrapped' | 'not-found';

/** Genuine slow-connection threshold before displaying Byte's patience banner */
export const SLOW_CONNECTION_THRESHOLD_MS = 3200;

/** Real network timeout for telemetry fetches so requests never hang indefinitely */
export const API_FETCH_TIMEOUT_MS = 9500;

/** Max automatic or manual backoff steps before capping retry delay */
export const MAX_BACKOFF_DELAY_MS = 16000;

/**
 * Classifies the active browser pathname.
 * Keeps /, /index.html, /wrapped/2026, /wrapped/2026/, and /wrapped/2026/index.html valid while routing unknown paths to 404.
 */
export function resolveAppRoute(pathname: string): AppRouteMatch {
  const normalized = ((pathname || '/').split('?')[0].split('#')[0].trim()) || '/';
  if (normalized === '/' || normalized === '/index.html') {
    return 'portfolio';
  }
  if (/^\/wrapped\/2026(?:\/(?:index\.html)?)?$/i.test(normalized)) {
    return 'wrapped';
  }
  return 'not-found';
}

/**
 * Configurable Maintenance Mode toggle (off by default).
 * Controlled via VITE_MAINTENANCE_MODE=true at build/runtime without requiring code changes.
 */
export function isMaintenanceModeEnabled(): boolean {
  const envFlag = import.meta.env.VITE_MAINTENANCE_MODE;
  return envFlag === 'true' || envFlag === '1';
}

export interface CachedTelemetryPayload<T> {
  data: T;
  cachedAt: string;
}

const CACHE_PREFIX = 'ap_telemetry_cache_v1_';

export function readTelemetryCache<T>(key: string): CachedTelemetryPayload<T> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedTelemetryPayload<T>;
    if (!parsed || !parsed.data || !parsed.cachedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeTelemetryCache<T>(key: string, data: T): string {
  const cachedAt = new Date().toISOString();
  if (typeof window === 'undefined') return cachedAt;
  try {
    const entry: CachedTelemetryPayload<T> = { data, cachedAt };
    window.localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota / private-browsing errors cleanly
  }
  return cachedAt;
}

export function formatCachedTimestamp(isoString: string | null | undefined): string {
  if (!isoString) return 'recently';
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'recently';
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  } catch {
    return 'recently';
  }
}

/**
 * Fetches JSON with an AbortController timeout and optional slow-response callback.
 */
export async function fetchJsonWithTimeout<T>(
  url: string,
  options?: {
    timeoutMs?: number;
    slowThresholdMs?: number;
    onSlow?: () => void;
    signal?: AbortSignal;
  }
): Promise<T> {
  const timeoutMs = options?.timeoutMs ?? API_FETCH_TIMEOUT_MS;
  const slowThresholdMs = options?.slowThresholdMs ?? SLOW_CONNECTION_THRESHOLD_MS;

  const controller = new AbortController();
  let timedOut = false;

  const abortFromExternal = () => controller.abort();
  if (options?.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', abortFromExternal, { once: true });
    }
  }

  const slowTimer =
    options?.onSlow && slowThresholdMs > 0
      ? window.setTimeout(() => {
          options.onSlow?.();
        }, slowThresholdMs)
      : 0;

  const timeoutTimer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as T & { error?: string };
    if (json && typeof json === 'object' && 'error' in json && json.error) {
      throw new Error(String(json.error));
    }
    return json;
  } catch (err) {
    if (timedOut) {
      throw new Error('Request timed out');
    }
    throw err;
  } finally {
    if (slowTimer) window.clearTimeout(slowTimer);
    window.clearTimeout(timeoutTimer);
    if (options?.signal) {
      options.signal.removeEventListener('abort', abortFromExternal);
    }
  }
}
