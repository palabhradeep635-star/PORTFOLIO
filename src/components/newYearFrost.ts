import { WRAPPED_2026_CONFIG } from '../features/wrapped/2026/wrapped.config';

export const COUNTDOWN_START = Date.parse('2026-12-31T00:00:00+05:30');
export const NEW_YEAR_START = Date.parse('2027-01-01T00:00:00+05:30');
export const NEW_YEAR_END = Date.parse(WRAPPED_2026_CONFIG.endTimestampISO);
export function isNewYearFrostActive(now = Date.now()) {
  return now >= NEW_YEAR_START && now <= NEW_YEAR_END;
}
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const t=clamp(x); return t*t*(3-2*t); };
/** Small, deterministic visual timeline shared by all rendering tiers. */
export function newYearPhase(progress: number) {
  const p = clamp(progress);
  return {
    oldAlpha: (1-ease((p-.12)/.27))*ease(p/.09),
    oldScatter: ease((p-.12)/.27),
    newAlpha: ease((p-.34)/.21)*(1-ease((p-.84)/.16)),
    newRise: 1-ease((p-.34)/.21),
    sparkle: Math.sin(Math.PI*clamp((p-.16)/.45)),
    burst: clamp((p-.45)/.55),
  };
}

export function midnightCountdown(now=Date.now()):number|null {const remaining=NEW_YEAR_START-now;return remaining>0&&remaining<=10_000?Math.ceil(remaining/1000):null;}

export function newYearCountdownText(now=Date.now()):string|null {
 if(now<COUNTDOWN_START||now>=NEW_YEAR_START)return null;
 const sec=Math.ceil((NEW_YEAR_START-now)/1000);
 if(sec<=10)return String(sec);
 const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
 return [h,m,s].map(n=>String(n).padStart(2,'0')).join(':');
}
