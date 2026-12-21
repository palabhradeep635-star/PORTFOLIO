export interface CardSnapStepResult {
  targetIndex: number;
  targetScrollLeft: number;
  wrapped: boolean;
}

/**
 * Computes the next discrete card snap target for stepped horizontal card auto-scrolling.
 * Avoids continuous marquee-style pixel creeping by snapping strictly to card offsets.
 */
export function computeNextCardSnapTarget(
  currentScrollLeft: number,
  cardOffsets: readonly number[],
  maxScrollLeft: number,
  direction: 1 | -1 = 1,
  tolerancePx = 8
): CardSnapStepResult | null {
  if (maxScrollLeft <= 4 || cardOffsets.length === 0) {
    return null;
  }

  const clampedOffsets = cardOffsets.map((offset) =>
    Math.min(maxScrollLeft, Math.max(0, offset))
  );

  // Deduplicate offsets that collapse within tolerance at maxScroll to prevent awkward micro-nudges
  const uniqueStops: Array<{ index: number; left: number }> = [];
  for (let i = 0; i < clampedOffsets.length; i += 1) {
    const left = clampedOffsets[i];
    const prev = uniqueStops[uniqueStops.length - 1];
    if (!prev || left - prev.left > Math.max(tolerancePx, 28)) {
      uniqueStops.push({ index: i, left });
    }
  }

  if (direction === 1) {
    for (const stop of uniqueStops) {
      if (stop.left > currentScrollLeft + tolerancePx) {
        return {
          targetIndex: stop.index,
          targetScrollLeft: stop.left,
          wrapped: false
        };
      }
    }
    return {
      targetIndex: 0,
      targetScrollLeft: 0,
      wrapped: true
    };
  }

  for (let i = uniqueStops.length - 1; i >= 0; i -= 1) {
    if (uniqueStops[i].left < currentScrollLeft - tolerancePx) {
      return {
        targetIndex: uniqueStops[i].index,
        targetScrollLeft: uniqueStops[i].left,
        wrapped: false
      };
    }
  }

  const lastStop = uniqueStops[uniqueStops.length - 1];
  return {
    targetIndex: lastStop.index,
    targetScrollLeft: lastStop.left,
    wrapped: true
  };
}

/**
 * Returns the index of the card whose offset is closest to the current scrollLeft.
 */
export function findClosestCardIndex(
  currentScrollLeft: number,
  cardOffsets: readonly number[]
): number {
  if (cardOffsets.length === 0) return 0;
  let closestIdx = 0;
  let minDist = Math.abs(currentScrollLeft - cardOffsets[0]);

  for (let i = 1; i < cardOffsets.length; i += 1) {
    const dist = Math.abs(currentScrollLeft - cardOffsets[i]);
    if (dist < minDist) {
      minDist = dist;
      closestIdx = i;
    }
  }
  return closestIdx;
}

export interface SequentialCardStepResult {
  nextIndex: number;
  targetScrollLeft: number;
  isLast: boolean;
}

/**
 * Steps sequentially from the current card index to the next card until the very last card.
 * Returns null once the last card has been reached.
 */
export function computeSequentialCardStep(
  currentIndex: number,
  cardOffsets: readonly number[],
  maxScrollLeft: number
): SequentialCardStepResult | null {
  const total = cardOffsets.length;
  if (total === 0) return null;

  const clampedCurrent = Math.min(total - 1, Math.max(0, currentIndex));
  if (clampedCurrent >= total - 1) {
    return null;
  }

  const nextIndex = clampedCurrent + 1;
  const rawOffset = cardOffsets[nextIndex] ?? maxScrollLeft;
  const targetScrollLeft = Math.min(
    Math.max(0, maxScrollLeft),
    Math.max(0, rawOffset)
  );

  return {
    nextIndex,
    targetScrollLeft,
    isLast: nextIndex === total - 1
  };
}
