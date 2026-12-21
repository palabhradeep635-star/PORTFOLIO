export interface WrappedCampaignConfig {
  year: number;
  title: string;
  tagline: string;
  bannerHeadline: string;
  bannerSubheadline: string;
  bannerCtaLabel: string;
  route: string;
  timeZone: 'Asia/Kolkata';
  startTimestampISO: string;
  endTimestampISO: string;
  archiveAvailable: boolean;
  palette: {
    cobalt: string;
    vermilion: string;
    acidLime: string;
    cream: string;
    ink: string;
  };
}

export const WRAPPED_2026_CONFIG: WrappedCampaignConfig = {
  year: 2026,
  title: 'Abhradeep Pal — 2026 Career Wrapped',
  tagline: 'A Year in the Making.',
  bannerHeadline: '2026 Career Wrapped',
  bannerSubheadline: 'A year of learning, building and engineering.',
  bannerCtaLabel: 'Experience 2026 Wrapped',
  route: '/wrapped/2026',
  timeZone: 'Asia/Kolkata',
  // Explicit promotional window in Asia/Kolkata (UTC+05:30): Dec 5, 2026 – Jan 5, 2027
  startTimestampISO: '2026-12-05T00:00:00+05:30',
  endTimestampISO: '2027-01-05T23:59:59+05:30',
  archiveAvailable: true,
  palette: {
    cobalt: '#2020B8',
    vermilion: '#FF6937',
    acidLime: '#D9F94C',
    cream: '#F4EDDB',
    ink: '#171717'
  }
};

/**
 * Checks whether the promotional campaign banner should be visible on the main portfolio
 * using explicit Asia/Kolkata timestamps (December 5, 2026 to January 5, 2027).
 */
export function isWrappedCampaignBannerActive(referenceDate: Date = new Date()): boolean {
  const startMs = Date.parse(WRAPPED_2026_CONFIG.startTimestampISO);
  const endMs = Date.parse(WRAPPED_2026_CONFIG.endTimestampISO);
  const nowMs = referenceDate.getTime();
  return nowMs >= startMs && nowMs <= endMs;
}

export interface WrappedChapterMeta {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
  themeBg: 'ink' | 'cobalt' | 'cream' | 'vermilion' | 'acid';
}

export const WRAPPED_2026_CHAPTERS: WrappedChapterMeta[] = [
  {
    id: 'wrapped-scene-01',
    number: '01',
    shortLabel: 'OPENING',
    title: 'Entering 2026 — A Year in the Making',
    themeBg: 'cobalt'
  },
  {
    id: 'wrapped-scene-02',
    number: '02',
    shortLabel: 'NUMBERS',
    title: 'Progress in Numbers',
    themeBg: 'ink'
  },
  {
    id: 'wrapped-scene-03',
    number: '03',
    shortLabel: 'ACADEMICS',
    title: 'Academic Evolution (Semesters 1–3)',
    themeBg: 'cream'
  },
  {
    id: 'wrapped-scene-04',
    number: '04',
    shortLabel: 'BUILDER',
    title: 'The Builder — Flagship Systems',
    themeBg: 'ink'
  },
  {
    id: 'wrapped-scene-05',
    number: '05',
    shortLabel: 'INNOVATION',
    title: 'Patent-Oriented Innovation',
    themeBg: 'vermilion'
  },
  {
    id: 'wrapped-scene-06',
    number: '06',
    shortLabel: 'CREDENTIALS',
    title: 'Credentials & Professional Development',
    themeBg: 'cream'
  },
  {
    id: 'wrapped-scene-07',
    number: '07',
    shortLabel: 'ITERATIONS',
    title: 'Challenges & Architectural Iterations',
    themeBg: 'ink'
  },
  {
    id: 'wrapped-scene-08',
    number: '08',
    shortLabel: 'TOOLKIT',
    title: 'Sculptural Technical Toolkit',
    themeBg: 'cobalt'
  },
  {
    id: 'wrapped-scene-09',
    number: '09',
    shortLabel: '2027',
    title: 'The Next Chapter — 2027 Iteration',
    themeBg: 'ink'
  }
];
