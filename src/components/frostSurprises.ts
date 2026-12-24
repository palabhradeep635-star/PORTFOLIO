/** A bounded, single-event scheduler driven by the navbar's existing animation clock. */
export type FrostSurprise = 'santa' | 'gift' | 'starlight' | 'flurry';
export type FrostSurpriseState = { kind: FrostSurprise | null; progress: number; age: number; direction: 1 | -1; count: number };
const kinds: FrostSurprise[] = ['santa', 'gift', 'starlight', 'flurry'];
const unit = (n: number) => Math.min(1, Math.max(0, n));

export function createFrostSurprises(low: boolean, rng: () => number = Math.random) {
  const random = (a: number, b: number) => a + unit(rng()) * (b - a);
  let delay = random(3.5, 6.5), duration = 1, last: FrostSurprise | null = null, sinceSanta = 3;
  const state: FrostSurpriseState = { kind: null, progress: 0, age: 0, direction: 1, count: 0 };
  function advance(dt: number, lane: number, santaReady: boolean) {
    if (!Number.isFinite(dt) || dt <= 0 || lane <= 0) return;
    dt = Math.min(dt, .1); // no catch-up bursts after visibility changes
    if (state.kind) {
      state.age += dt; state.progress = unit(state.age / duration);
      if (state.progress === 1) {
        last = state.kind; sinceSanta = last === 'santa' ? 0 : sinceSanta + 1;
        state.kind = null; state.progress = 0; state.age = 0;
        delay = low ? random(13, 23) : random(6, 14);
      }
      return;
    }
    delay -= dt;
    if (delay > 0) return;
    const options = kinds.filter(k => k !== last && (k !== 'santa' || santaReady));
    const next = santaReady && sinceSanta >= 3 && last !== 'santa' ? 'santa' : options[Math.min(options.length - 1, Math.floor(unit(rng()) * options.length))];
    state.kind = next; state.progress = 0; state.age = 0; state.count++;
    state.direction = rng() < .5 ? -1 : 1;
    duration = next === 'santa' ? Math.max(5, Math.min(14, lane / (low ? 37 : 56))) : next === 'flurry' ? random(3.2, 4.6) : random(2.7, 4.1);
  }
  function reset() { state.kind = null; state.progress = 0; state.age = 0; delay = random(3.5, 6.5); }
  return { state, advance, reset };
}
