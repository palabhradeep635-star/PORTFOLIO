import { SANTA_GIFT_STOP_SECONDS } from './santaGiftPhase';
import { MIDNIGHT_SHOW_SECONDS } from './newYearSpectacle';

/** A bounded, single-event scheduler driven by the navbar's existing animation clock. */
export type FrostSurprise = 'santa' | 'gift' | 'starlight' | 'flurry' | 'celebration' | 'newyear';
export type FrostSurpriseState = { kind: FrostSurprise | null; progress: number; age: number; direction: 1 | -1; count: number };
const kinds: FrostSurprise[] = ['santa', 'gift', 'starlight', 'flurry', 'celebration'];
const unit = (n: number) => Math.min(1, Math.max(0, n));

export function createFrostSurprises(low: boolean, rng: () => number = Math.random) {
  const random = (a: number, b: number) => a + unit(rng()) * (b - a);
  let delay = random(3.5, 6.5), duration = 1, last: FrostSurprise | null = null, sinceSanta = 3, sinceCelebration = 3, sinceNewYear = 0, newYearStarted = false, celebrateNext = false;
  const state: FrostSurpriseState = { kind: null, progress: 0, age: 0, direction: 1, count: 0 };
  function advance(dt: number, lane: number, santaReady: boolean, newYearActive = false, celebrationAllowed = true) {
    if (!Number.isFinite(dt) || dt <= 0 || lane <= 0) return;
    dt = Math.min(dt, .1); // no catch-up bursts after visibility changes
    // A visit must end at the Christmas cutoff, including an already-open tab.
    if((state.kind==='santa'&&!santaReady)||(state.kind==='celebration'&&!celebrationAllowed)){last=state.kind;state.kind=null;state.age=0;state.progress=0;delay=.9;}

    if (newYearActive && !newYearStarted) {
      newYearStarted = true; celebrateNext = true;
      // Midnight has priority over an in-flight ordinary surprise.
      if(state.kind){last=state.kind;state.kind=null;state.progress=0;state.age=0;}
      delay = Math.min(delay, .18);
    } else if (!newYearActive && newYearStarted) {
      newYearStarted = false; celebrateNext = false;
      if (state.kind === 'newyear') { state.kind=null; state.progress=0; state.age=0; delay=1; }
    }
    if (state.kind) {
      state.age += dt; state.progress = unit(state.age / duration);
      if (state.progress === 1) {
        last = state.kind; sinceSanta = last === 'santa' ? 0 : sinceSanta + 1;
        sinceNewYear = last === 'newyear' ? 0 : sinceNewYear + 1;
        sinceCelebration = last === 'celebration' ? 0 : sinceCelebration + 1;
        state.kind = null; state.progress = 0; state.age = 0;
        delay = celebrateNext ? .24 : low ? random(13, 23) : random(6, 14);
      }
      return;
    }
    delay -= dt;
    if (delay > 0) return;
    const available: FrostSurprise[] = newYearActive ? [...kinds, 'newyear'] : kinds;
    const options = available.filter(k => k !== last && (k !== 'santa' || santaReady) && (k!=='celebration'||celebrationAllowed));
    const next = newYearActive && (celebrateNext || sinceNewYear >= 5) && last !== 'newyear' ? 'newyear'
      : santaReady && sinceSanta >= 3 && last !== 'santa' ? 'santa'
      : celebrationAllowed && sinceCelebration >= 3 && last !== 'celebration' ? 'celebration' : options[Math.min(options.length - 1, Math.floor(unit(rng()) * options.length))];
    if (next === 'newyear') celebrateNext = false;

    state.kind = next; state.progress = 0; state.age = 0; state.count++;
    state.direction = rng() < .5 ? -1 : 1;
    duration = next === 'newyear' ? MIDNIGHT_SHOW_SECONDS : next === 'santa' ? Math.max(5, Math.min(14, lane / (low ? 37 : 56))) + SANTA_GIFT_STOP_SECONDS : next === 'celebration' ? random(4.4, 5.5) : next === 'flurry' ? random(3.2, 4.6) : random(2.7, 4.1);
  }
  function reset() { state.kind = null; state.progress = 0; state.age = 0; delay = random(3.5, 6.5); }
  return { state, advance, reset };
}
