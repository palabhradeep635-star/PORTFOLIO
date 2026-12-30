import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { NewYearCountdown } from '../src/components/NewYearCountdown';
import { COUNTDOWN_START, NEW_YEAR_START } from '../src/components/newYearFrost';

const originalNow = Date.now;
function renderAt(now: number) {
  Date.now = () => now;
  try { return renderToStaticMarkup(<NewYearCountdown />); }
  finally { Date.now = originalNow; }
}
assert.equal(renderAt(COUNTDOWN_START - 1), '');
const start = renderAt(COUNTDOWN_START);
assert.match(start, /role="timer"/);
assert.match(start, /24 hours, 0 minutes, 0 seconds until 2027/);
assert.match(start, />2027</);
assert.match(start, />HRS</);
assert.match(start, />MIN</);
assert.match(start, />SEC</);
assert.match(renderAt(NEW_YEAR_START - 10_001), /0 hours, 0 minutes, 11 seconds until 2027/);
const finale = renderAt(NEW_YEAR_START - 10_000);
assert.match(finale, /data-finale="true"/);
assert.match(finale, /10 seconds until 2027/);
assert.match(finale, /TO MIDNIGHT/);
assert.match(renderAt(NEW_YEAR_START - 1), /1 second until 2027/);
assert.equal(renderAt(NEW_YEAR_START), '');
assert.equal(renderAt(NEW_YEAR_START + 900_000), '');
console.log('Countdown markup, 24-hour display, final ten seconds and midnight removal verified.');
