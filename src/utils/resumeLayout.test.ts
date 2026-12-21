import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLeftColumnWidth,
  computeStackedBarSegments,
  computeTagPillRows,
  formatDisplayUrl,
  mergeLiveTelemetry,
  sanitizePdfText,
  shouldStartNewPage
} from './resumeLayout';

test('sanitizePdfText normalizes non-WinAnsi symbols for built-in PDF Helvetica', () => {
  assert.strictEqual(
    sanitizePdfText('260 × 260 · B2C → B2B · 4★ Gold — “Verified”'),
    '260 x 260 | B2C -> B2B | 4* Gold - "Verified"'
  );
  assert.strictEqual(sanitizePdfText('Contact ↗'), 'Contact');
});

test('formatDisplayUrl removes protocol, www, and trailing slash cleanly', () => {
  assert.strictEqual(
    formatDisplayUrl('https://www.linkedin.com/in/abhradeep-pal-14ab8637a/'),
    'linkedin.com/in/abhradeep-pal-14ab8637a'
  );
  assert.strictEqual(
    formatDisplayUrl('https://github.com/palabhradeep635-star/'),
    'github.com/palabhradeep635-star'
  );
});

test('computeLeftColumnWidth reserves gap so left headings never overlap right labels', () => {
  assert.strictEqual(computeLeftColumnWidth(182, 36, 6), 140);
  assert.strictEqual(computeLeftColumnWidth(182, 160, 6), 40);
});

test('shouldStartNewPage flags overflow cleanly before the footer zone', () => {
  assert.strictEqual(shouldStartNewPage(240, 28, 297, 18), false);
  assert.strictEqual(shouldStartNewPage(258, 28, 297, 18), true);
});

test('computeTagPillRows wraps pills cleanly without exceeding maxWidth', () => {
  const rows = computeTagPillRows(
    ['EfficientNet-B3', 'Transfer Learning', 'Python', 'PlantVillage'],
    (t) => t.length * 1.6,
    56,
    2,
    2
  );
  assert.ok(rows.length >= 2);
  rows.forEach((row) => {
    const last = row[row.length - 1];
    assert.ok(last.xOffsetMm + last.widthMm <= 56 + 0.01);
  });
});

test('computeStackedBarSegments sums strictly to totalWidthMm and skips zeros', () => {
  const segs = computeStackedBarSegments(100, 60, 20, 100);
  assert.strictEqual(segs.length, 3);
  const sum = segs.reduce((acc, s) => acc + s.widthMm, 0);
  assert.ok(Math.abs(sum - 100) < 0.01);
  assert.deepStrictEqual(computeStackedBarSegments(0, 0, 0, 100), []);
});

test('mergeLiveTelemetry safely merges partial payloads and extracts top topics', () => {
  const merged = mergeLiveTelemetry(
    {
      totalSolved: 145,
      easySolved: 82,
      mediumSolved: 54,
      hardSolved: 9,
      streak: 12,
      topicBreakdown: [
        { name: 'Arrays', count: 40 },
        { name: 'Dynamic Programming', count: 22 },
        { name: 'Graphs', count: 14 }
      ]
    },
    null,
    { totalContributions: 312, publicRepos: 18 }
  );
  assert.strictEqual(merged.syncedLive, true);
  assert.strictEqual(merged.dsaTotal, 145);
  assert.strictEqual(merged.cfRating, null);
  assert.strictEqual(merged.githubContributions, 312);
  assert.deepStrictEqual(merged.topTopics, ['Arrays', 'Dynamic Programming', 'Graphs']);

  const empty = mergeLiveTelemetry(null, null, null);
  assert.strictEqual(empty.syncedLive, false);
  assert.deepStrictEqual(empty.topTopics, []);
});
