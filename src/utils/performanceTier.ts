export type PerformanceTier = 'high' | 'balanced' | 'low';

export interface DeviceCapabilitySignals {
  hardwareConcurrency?: number | null;
  deviceMemory?: number | null;
  saveData?: boolean;
  prefersReducedMotion?: boolean;
  isCoarsePointer?: boolean;
}

/**
 * Classifies the client device into an adaptive rendering tier so animations,
 * blurs, and compositing layers stay crisp on flagship machines while remaining
 * fluid on budget laptops and older phones.
 */
export function resolvePerformanceTier(signals: DeviceCapabilitySignals): PerformanceTier {
  if (signals.prefersReducedMotion || signals.saveData) {
    return 'low';
  }

  const cores = typeof signals.hardwareConcurrency === 'number' && signals.hardwareConcurrency > 0
    ? signals.hardwareConcurrency
    : null;
  const memory = typeof signals.deviceMemory === 'number' && signals.deviceMemory > 0
    ? signals.deviceMemory
    : null;

  if ((cores !== null && cores <= 2) || (memory !== null && memory <= 2)) {
    return 'low';
  }

  if ((cores !== null && cores <= 4) || (memory !== null && memory <= 4)) {
    return signals.isCoarsePointer ? 'low' : 'balanced';
  }

  if (signals.isCoarsePointer && ((cores !== null && cores <= 6) || (memory !== null && memory <= 6))) {
    return 'balanced';
  }

  return 'high';
}

/**
 * Detects current browser capabilities and stamps `data-perf-tier` on <html>.
 * Returns a cleanup callback that unsubscribes from reduced-motion changes.
 */
export function applyPerformanceTier(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const root = document.documentElement;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const reducedQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const coarseQuery = window.matchMedia?.('(pointer: coarse)');

  const update = () => {
    const tier = resolvePerformanceTier({
      hardwareConcurrency: nav.hardwareConcurrency,
      deviceMemory: nav.deviceMemory,
      saveData: Boolean(nav.connection?.saveData),
      prefersReducedMotion: Boolean(reducedQuery?.matches),
      isCoarsePointer: Boolean(coarseQuery?.matches)
    });
    root.dataset.perfTier = tier;
  };

  update();

  reducedQuery?.addEventListener?.('change', update);
  coarseQuery?.addEventListener?.('change', update);

  return () => {
    reducedQuery?.removeEventListener?.('change', update);
    coarseQuery?.removeEventListener?.('change', update);
  };
}
