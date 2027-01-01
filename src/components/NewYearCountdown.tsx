import { useEffect, useState } from 'react';
import { COUNTDOWN_START, NEW_YEAR_START, newYearCountdownText } from './newYearFrost';

/** A wall-clock timer, deliberately independent of the winter canvas frame loop. */
export function NewYearCountdown() {
  const [countdown, setCountdown] = useState(() => newYearCountdownText());
  useEffect(() => {
    let timer: number | undefined;
    function sync() {
      window.clearTimeout(timer);
      const now = Date.now();
      setCountdown(newYearCountdownText(now));
      if (document.hidden || now >= NEW_YEAR_START) return;
      // Recalculate from the absolute IST target each tick rather than decrementing.
      // Align to the next second and recover immediately after background throttling.
      const delay = now < COUNTDOWN_START ? COUNTDOWN_START - now : 1000 - (now % 1000);
      timer = window.setTimeout(sync, Math.min(delay + 10, 2_147_000_000));
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  if (countdown === null) return null;
  const finale = !countdown.includes(':');
  const units = finale ? [countdown.padStart(2, '0')] : countdown.split(':');
  const labels = ['HRS', 'MIN', 'SEC'];
  const aria = finale ? countdown + (countdown === '1' ? ' second until 2027' : ' seconds until 2027') :
    units.map((value, i) => Number(value) + ' ' + ['hours', 'minutes', 'seconds'][i]).join(', ') + ' until 2027';

  return (
    <div className="winter-countdown" data-finale={String(finale)} role="timer" aria-label={aria} aria-live="off">
      <div className="winter-countdown-year" aria-hidden="true">
        <span className="winter-countdown-eyebrow"><i/> NEW YEAR</span>
        <span className="winter-countdown-year-number">2027</span>
      </div>
      <div className="winter-countdown-units" aria-hidden="true">
        {units.map((value, i) => (
          <div className="winter-countdown-unit" key={i}>
            <div className="winter-countdown-number">
              <span key={value}>{value}</span>
            </div>
            <span className="winter-countdown-label">{finale ? 'TO MIDNIGHT' : labels[i]}</span>
          </div>
        ))}
      </div>
      <span className="winter-countdown-timezone" aria-hidden="true">IST</span>
    </div>
  );
}
