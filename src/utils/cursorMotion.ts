export type CursorKind = 'default' | 'interactive' | 'text';

export interface CursorPoint {
  x: number;
  y: number;
}

/**
 * Frame-rate-independent exponential smoothing step.
 * Behaves identically at 30Hz, 60Hz, 120Hz, 144Hz, and 240Hz without overshoot.
 */
export function stepExponentialFollow(
  current: CursorPoint,
  target: CursorPoint,
  lambda: number,
  dtSeconds: number
): { x: number; y: number; settled: boolean } {
  const safeDt = Math.max(0, Math.min(0.05, dtSeconds));
  const dx = target.x - current.x;
  const dy = target.y - current.y;

  if (Math.hypot(dx, dy) < 0.12) {
    return { x: target.x, y: target.y, settled: true };
  }

  const alpha = 1 - Math.exp(-Math.max(0.1, lambda) * safeDt);
  const nextX = current.x + dx * alpha;
  const nextY = current.y + dy * alpha;
  const remaining = Math.hypot(target.x - nextX, target.y - nextY);

  if (remaining < 0.12) {
    return { x: target.x, y: target.y, settled: true };
  }

  return { x: nextX, y: nextY, settled: false };
}

/**
 * Determines the visual cursor state from the hovered element attributes.
 * Pure helper so tests never need a DOM.
 */
export function classifyCursorKind(meta: {
  tagName?: string | null;
  type?: string | null;
  role?: string | null;
  isContentEditable?: boolean;
  isInteractiveAncestor?: boolean;
}): CursorKind {
  const tag = (meta.tagName || '').toUpperCase();
  const inputType = (meta.type || '').toLowerCase();
  const role = (meta.role || '').toLowerCase();

  if (
    meta.isContentEditable ||
    tag === 'TEXTAREA' ||
    (tag === 'INPUT' &&
      !['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'color', 'file'].includes(
        inputType
      ))
  ) {
    return 'text';
  }

  if (
    meta.isInteractiveAncestor ||
    tag === 'A' ||
    tag === 'BUTTON' ||
    tag === 'SELECT' ||
    tag === 'SUMMARY' ||
    role === 'button' ||
    role === 'link' ||
    role === 'tab' ||
    role === 'menuitem'
  ) {
    return 'interactive';
  }

  return 'default';
}
