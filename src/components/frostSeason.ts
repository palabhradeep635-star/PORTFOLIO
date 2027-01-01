// The public portfolio follows India time, independent of the visitor's timezone.
const IST_OFFSET_MS = 330 * 60 * 1000;
export function isChristmasSantaActive(now = Date.now()) {
  const ist = new Date(now + IST_OFFSET_MS);
  return ist.getUTCMonth() === 11 && ist.getUTCDate() <= 25;
}
