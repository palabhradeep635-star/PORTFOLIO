/** One bounded visit in the existing navbar clock: arrive, stop, give two gifts, depart. */
const unit = (n: number) => Math.min(1, Math.max(0, n));
export const SANTA_GIFT_STOP_SECONDS = 3.4;

export function santaGiftPhase(age: number, progress: number, lane: number, spriteWidth: number, sceneX: number, sceneWidth: number, direction: 1 | -1) {
  const duration = progress > 0 ? age / progress : 5 + SANTA_GIFT_STOP_SECONDS;
  const travelTime = Math.max(.1, duration - SANTA_GIFT_STOP_SECONDS);
  const start = direction === 1 ? -spriteWidth / 2 : lane + spriteWidth / 2;
  const end = direction === 1 ? lane + spriteWidth / 2 : -spriteWidth / 2;
  const gap = 1.2;
  const stop = Math.min(lane - spriteWidth / 2, Math.max(spriteWidth / 2,
    sceneX - direction * ((sceneWidth + spriteWidth) / 2 + gap)));
  const approachTime = travelTime * Math.abs(stop - start) / Math.abs(end - start);
  const departTime = Math.max(.1, travelTime - approachTime);
  const stopped = age >= approachTime && age <= approachTime + SANTA_GIFT_STOP_SECONDS;
  const dwell = unit((age - approachTime) / SANTA_GIFT_STOP_SECONDS);
  const departure = unit((age - approachTime - SANTA_GIFT_STOP_SECONDS) / departTime);
  const x = age < approachTime
    ? start + (stop - start) * (1 - (1 - unit(age / Math.max(.1, approachTime))) ** 1.4)
    : stopped ? stop : stop + (end - stop) * departure ** 1.4;
  const first = unit((dwell - .10) / .26), second = unit((dwell - .39) / .26);
  return {
    x, stopped, dwell, departure,
    first, second,
    wave: dwell > .22 && departure < .34,
    giftAlpha: 1 - unit((departure - .72) / .28)
  };
}
