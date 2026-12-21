import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractCityFromTimeZone,
  getTimeOfDayPeriod,
  getIstHour24,
  getDynamicGreetings,
  getNextGreetingIndex
} from './dynamicGreeting';

test('getTimeOfDayPeriod maps all boundary hours accurately', () => {
  assert.equal(getTimeOfDayPeriod(0), 'night');
  assert.equal(getTimeOfDayPeriod(1), 'late_night');
  assert.equal(getTimeOfDayPeriod(4), 'late_night');
  assert.equal(getTimeOfDayPeriod(5), 'early_morning');
  assert.equal(getTimeOfDayPeriod(7), 'early_morning');
  assert.equal(getTimeOfDayPeriod(8), 'morning');
  assert.equal(getTimeOfDayPeriod(11), 'morning');
  assert.equal(getTimeOfDayPeriod(12), 'afternoon');
  assert.equal(getTimeOfDayPeriod(16), 'afternoon');
  assert.equal(getTimeOfDayPeriod(17), 'evening');
  assert.equal(getTimeOfDayPeriod(20), 'evening');
  assert.equal(getTimeOfDayPeriod(21), 'night');
  assert.equal(getTimeOfDayPeriod(23), 'night');
});

test('getIstHour24 converts UTC timestamps to Asia/Kolkata hour (0-23)', () => {
  // 00:00 UTC === 05:30 IST
  assert.equal(getIstHour24(new Date('2026-06-01T00:00:00Z')), 5);
  // 18:30 UTC === 00:00 IST (tests 24 -> 0 normalization)
  assert.equal(getIstHour24(new Date('2026-06-01T18:30:00Z')), 0);
  // 09:00 UTC === 14:30 IST
  assert.equal(getIstHour24(new Date('2026-06-01T09:00:00Z')), 14);
  // 13:00 UTC === 18:30 IST
  assert.equal(getIstHour24(new Date('2026-06-01T13:00:00Z')), 18);
});

test('extractCityFromTimeZone extracts clean display city names', () => {
  assert.equal(extractCityFromTimeZone('America/Los_Angeles'), 'Los Angeles');
  assert.equal(extractCityFromTimeZone('Asia/Kolkata'), 'India');
  assert.equal(extractCityFromTimeZone('Europe/Paris'), 'Paris');
  assert.equal(extractCityFromTimeZone('Etc/UTC'), null);
  assert.equal(extractCityFromTimeZone('UTC'), null);
});

test('getDynamicGreetings blends time, location, and situation context', () => {
  // Visitor in Los Angeles, returning, mobile, Friday afternoon, Dec 20
  const laList = getDynamicGreetings({
    now: new Date('2026-12-20T22:00:00Z'), // Sunday 2:00 PM PST
    timeZone: 'America/Los_Angeles',
    locale: 'en-US',
    visitCount: 2,
    isMobile: true,
    isOffline: false
  });
  assert.ok(laList.includes('Good afternoon'));
  assert.ok(laList.includes('Closing the year strong'));
  assert.ok(laList.includes('Welcome back'));
  assert.ok(laList.includes('Hello, Los Angeles'));

  // Offline visitor in Tokyo at evening
  const tokyoList = getDynamicGreetings({
    now: new Date('2026-06-01T10:00:00Z'), // Monday 7:00 PM JST
    timeZone: 'Asia/Tokyo',
    locale: 'ja-JP',
    visitCount: 1,
    isOffline: true,
    isMobile: false
  });
  assert.ok(tokyoList.includes('Good evening'));
  assert.ok(tokyoList.includes('Browsing offline'));
  assert.ok(tokyoList.includes('Konbanwa'));

  // Visitor in India (West Bengal / Bengali locale) on Independence Day morning
  const indiaList = getDynamicGreetings({
    now: new Date('2026-08-15T04:00:00Z'), // Saturday 9:30 AM IST
    timeZone: 'Asia/Kolkata',
    locale: 'bn-IN',
    visitCount: 5,
    isOffline: false,
    isMobile: false
  });
  assert.ok(indiaList.includes('Good morning'));
  assert.ok(indiaList.includes('Happy Independence Day'));
  assert.ok(indiaList.includes('Nomoshkar'));

  // All entries must be unique and non-empty
  for (const list of [laList, tokyoList, indiaList]) {
    assert.ok(list.length >= 4 && list.length <= 6);
    assert.equal(new Set(list).size, list.length);
  }
});

test('getDynamicGreetings handles Date-only backwards-compatible call', () => {
  const list = getDynamicGreetings(new Date('2026-06-01T08:00:00Z')); // 13:30 IST
  assert.equal(list[0], 'Good afternoon');
  assert.ok(list.includes('Nomoshkar'));
});

test('getNextGreetingIndex cycles cleanly and handles zero total', () => {
  assert.equal(getNextGreetingIndex(0, 4), 1);
  assert.equal(getNextGreetingIndex(3, 4), 0);
  assert.equal(getNextGreetingIndex(0, 0), 0);
});
