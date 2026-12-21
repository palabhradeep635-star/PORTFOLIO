import {
  isWrappedCampaignBannerActive,
  WRAPPED_2026_CONFIG,
} from '../features/wrapped/2026/wrapped.config';

export type LoadingMessageCategory =
  | 'time_based'
  | 'engineering'
  | 'creative_cinematic'
  | 'minimal_sophisticated'
  | 'seasonal_festive'
  | 'visitor_status'
  | 'wrapped_campaign'
  | 'playful_witty';

export type TimeOfDayBucket =
  | 'early_morning'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'late_night';

export type SeasonBucket = 'winter' | 'spring' | 'summer' | 'autumn';

export interface DateWindow {
  startMonth: number; // 1-12
  startDay: number; // 1-31
  endMonth: number; // 1-12
  endDay: number; // 1-31
}

export interface LoadingMessageDefinition {
  id: string;
  text: string;
  accentPhrase?: string;
  category: LoadingMessageCategory;
  kickerLabel: string;
  priorityTier: 1 | 2 | 3 | 4 | 5;
  weight: number;
  timeBucket?: TimeOfDayBucket;
  visitorType?: 'first' | 'returning';
  season?: SeasonBucket;
  months?: number[]; // 1-12
  dateWindow?: DateWindow;
  daysOfWeek?: number[]; // 0-6
  campaignStartIst?: string;
  campaignEndIst?: string;
  requiresVisualUpdate?: boolean;
  requiresPortfolioUpdate?: boolean;
  isWrappedPromo?: boolean;
}

export interface LoadingMessageConfig {
  hasRecentVisualUpdate: boolean;
  hasRecentPortfolioUpdate: boolean;
  newYearCampaign: {
    startIst: string;
    endIst: string;
  };
  wrappedCampaign: {
    startIst: string;
    endIst: string;
  };
}

export const LOADING_MESSAGE_CONFIG: LoadingMessageConfig = {
  // Set to true only when an actual redesign or visual refresh has just shipped
  hasRecentVisualUpdate: false,
  hasRecentPortfolioUpdate: false,
  newYearCampaign: {
    startIst: '2026-12-31T18:00:00+05:30',
    endIst: '2027-01-07T23:59:59+05:30',
  },
  wrappedCampaign: {
    startIst: WRAPPED_2026_CONFIG.startTimestampISO,
    endIst: WRAPPED_2026_CONFIG.endTimestampISO,
  },
};

/**
 * Structured 150-greeting library with exact category distribution:
 * - Time-based greetings: 25
 * - Engineering and programming: 25
 * - Creative and cinematic: 25
 * - Minimal and sophisticated: 20
 * - Seasonal and festive: 20
 * - First-time and returning visitors: 15
 * - Career Wrapped campaign: 10
 * - Playful and witty: 10
 * Total: 150 unique, concise (3–8 word) greetings.
 */
export const LOADING_MESSAGES: LoadingMessageDefinition[] = [
  // ============================================================================
  // 1. TIME-BASED GREETINGS (25 messages — strictly gated by local time bucket)
  // ============================================================================
  // Early Morning (04:00 - 06:59) — 5
  {
    id: 'time-01-up-before-world',
    text: 'Up before the world wakes.',
    accentPhrase: 'world wakes.',
    category: 'time_based',
    kickerLabel: 'Early Morning',
    priorityTier: 3,
    weight: 28,
    timeBucket: 'early_morning',
  },
  {
    id: 'time-02-dawn-quiet-focus',
    text: 'Quiet hours build the sharpest ideas.',
    accentPhrase: 'sharpest ideas.',
    category: 'time_based',
    kickerLabel: 'Early Morning',
    priorityTier: 3,
    weight: 26,
    timeBucket: 'early_morning',
  },
  {
    id: 'time-03-first-light',
    text: 'First light. Fresh focus.',
    accentPhrase: 'Fresh focus.',
    category: 'time_based',
    kickerLabel: 'Early Morning',
    priorityTier: 3,
    weight: 26,
    timeBucket: 'early_morning',
  },
  {
    id: 'time-04-early-start',
    text: 'An early start to something interesting.',
    accentPhrase: 'something interesting.',
    category: 'time_based',
    kickerLabel: 'Early Morning',
    priorityTier: 3,
    weight: 25,
    timeBucket: 'early_morning',
  },
  {
    id: 'time-05-dawn-curiosity',
    text: 'Dawn belongs to the curious.',
    accentPhrase: 'the curious.',
    category: 'time_based',
    kickerLabel: 'Early Morning',
    priorityTier: 3,
    weight: 25,
    timeBucket: 'early_morning',
  },

  // Morning (07:00 - 11:59) — 5
  {
    id: 'time-06-good-morning-curious',
    text: 'Good morning, curious mind.',
    accentPhrase: 'curious mind.',
    category: 'time_based',
    kickerLabel: 'Morning',
    priorityTier: 3,
    weight: 30,
    timeBucket: 'morning',
  },
  {
    id: 'time-07-morning-clarity',
    text: 'Good morning. Clarity starts here.',
    accentPhrase: 'starts here.',
    category: 'time_based',
    kickerLabel: 'Morning',
    priorityTier: 3,
    weight: 27,
    timeBucket: 'morning',
  },
  {
    id: 'time-08-morning-build',
    text: 'Good morning. Let us build something.',
    accentPhrase: 'build something.',
    category: 'time_based',
    kickerLabel: 'Morning',
    priorityTier: 3,
    weight: 27,
    timeBucket: 'morning',
  },
  {
    id: 'time-09-morning-fresh-slate',
    text: 'A fresh morning and a clean slate.',
    accentPhrase: 'clean slate.',
    category: 'time_based',
    kickerLabel: 'Morning',
    priorityTier: 3,
    weight: 25,
    timeBucket: 'morning',
  },
  {
    id: 'time-10-morning-momentum',
    text: 'Morning light. New ideas in motion.',
    accentPhrase: 'in motion.',
    category: 'time_based',
    kickerLabel: 'Morning',
    priorityTier: 3,
    weight: 25,
    timeBucket: 'morning',
  },

  // Afternoon (12:00 - 16:59) — 5
  {
    id: 'time-11-afternoon-momentum',
    text: 'Good afternoon. Keeping the momentum going.',
    accentPhrase: 'momentum going.',
    category: 'time_based',
    kickerLabel: 'Afternoon',
    priorityTier: 3,
    weight: 28,
    timeBucket: 'afternoon',
  },
  {
    id: 'time-12-afternoon-ideas',
    text: 'Good afternoon. Ideas in full stride.',
    accentPhrase: 'full stride.',
    category: 'time_based',
    kickerLabel: 'Afternoon',
    priorityTier: 3,
    weight: 27,
    timeBucket: 'afternoon',
  },
  {
    id: 'time-13-midday-craft',
    text: 'Midday focus. Thoughtful engineering ahead.',
    accentPhrase: 'engineering ahead.',
    category: 'time_based',
    kickerLabel: 'Afternoon',
    priorityTier: 3,
    weight: 25,
    timeBucket: 'afternoon',
  },
  {
    id: 'time-14-afternoon-pause',
    text: 'A good hour to explore new work.',
    accentPhrase: 'new work.',
    category: 'time_based',
    kickerLabel: 'Afternoon',
    priorityTier: 3,
    weight: 25,
    timeBucket: 'afternoon',
  },
  {
    id: 'time-15-afternoon-pace',
    text: 'Steady pace. Sharp execution.',
    accentPhrase: 'Sharp execution.',
    category: 'time_based',
    kickerLabel: 'Afternoon',
    priorityTier: 3,
    weight: 24,
    timeBucket: 'afternoon',
  },

  // Evening (17:00 - 21:59) — 5
  {
    id: 'time-16-evening-creativity',
    text: 'Good evening. Creativity never clocks out.',
    accentPhrase: 'never clocks out.',
    category: 'time_based',
    kickerLabel: 'Evening',
    priorityTier: 3,
    weight: 28,
    timeBucket: 'evening',
  },
  {
    id: 'time-17-evening-unwind',
    text: 'Good evening. Take a look around.',
    accentPhrase: 'look around.',
    category: 'time_based',
    kickerLabel: 'Evening',
    priorityTier: 3,
    weight: 27,
    timeBucket: 'evening',
  },
  {
    id: 'time-18-evening-interesting',
    text: 'Ending the day with something interesting.',
    accentPhrase: 'something interesting.',
    category: 'time_based',
    kickerLabel: 'Evening',
    priorityTier: 3,
    weight: 26,
    timeBucket: 'evening',
  },
  {
    id: 'time-19-evening-golden',
    text: 'Evening hours. Unhurried exploration.',
    accentPhrase: 'Unhurried exploration.',
    category: 'time_based',
    kickerLabel: 'Evening',
    priorityTier: 3,
    weight: 25,
    timeBucket: 'evening',
  },
  {
    id: 'time-20-evening-reflection',
    text: 'Good evening, fellow builder.',
    accentPhrase: 'fellow builder.',
    category: 'time_based',
    kickerLabel: 'Evening',
    priorityTier: 3,
    weight: 25,
    timeBucket: 'evening',
  },

  // Late Night (22:00 - 03:59) — 5
  {
    id: 'time-21-midnight-oil',
    text: 'Burning the midnight oil?',
    accentPhrase: 'midnight oil?',
    category: 'time_based',
    kickerLabel: 'Late Night',
    priorityTier: 3,
    weight: 30,
    timeBucket: 'late_night',
  },
  {
    id: 'time-22-night-curiosity',
    text: 'Late-night curiosity hits differently.',
    accentPhrase: 'hits differently.',
    category: 'time_based',
    kickerLabel: 'Late Night',
    priorityTier: 3,
    weight: 28,
    timeBucket: 'late_night',
  },
  {
    id: 'time-23-after-hours',
    text: 'Welcome to the after-hours workshop.',
    accentPhrase: 'after-hours workshop.',
    category: 'time_based',
    kickerLabel: 'Late Night',
    priorityTier: 3,
    weight: 27,
    timeBucket: 'late_night',
  },
  {
    id: 'time-24-night-builders',
    text: 'The best systems are built after dark.',
    accentPhrase: 'after dark.',
    category: 'time_based',
    kickerLabel: 'Late Night',
    priorityTier: 3,
    weight: 26,
    timeBucket: 'late_night',
  },
  {
    id: 'time-25-night-owl',
    text: 'Still awake? You are in good company.',
    accentPhrase: 'good company.',
    category: 'time_based',
    kickerLabel: 'Late Night',
    priorityTier: 3,
    weight: 26,
    timeBucket: 'late_night',
  },

  // ============================================================================
  // 2. ENGINEERING AND PROGRAMMING (25 messages)
  // ============================================================================
  {
    id: 'eng-01-revving-engines',
    text: 'Revving the engines.',
    accentPhrase: 'the engines.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-02-compiling-curiosity',
    text: 'Compiling curiosity.',
    accentPhrase: 'curiosity.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'eng-03-engineering-extraordinary',
    text: 'Engineering the extraordinary.',
    accentPhrase: 'the extraordinary.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'eng-04-hardware-meets-vision',
    text: 'Where silicon meets intelligent vision.',
    accentPhrase: 'intelligent vision.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-05-precision-in-every-loop',
    text: 'Precision in every control loop.',
    accentPhrase: 'control loop.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-06-from-circuit-to-code',
    text: 'From bare metal to neural inference.',
    accentPhrase: 'neural inference.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-07-built-with-intent',
    text: 'Built with algorithmic intent.',
    accentPhrase: 'algorithmic intent.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-08-deterministic-by-design',
    text: 'Deterministic by design.',
    accentPhrase: 'by design.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-09-clean-logic',
    text: 'Clean logic. Measurable impact.',
    accentPhrase: 'Measurable impact.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-10-systems-that-think',
    text: 'Building systems that sense and respond.',
    accentPhrase: 'sense and respond.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-11-thought-to-execution',
    text: 'From thought to execution.',
    accentPhrase: 'to execution.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-12-low-latency-craft',
    text: 'Low latency. High conviction.',
    accentPhrase: 'High conviction.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-13-structured-thinking',
    text: 'Structured thinking in every line.',
    accentPhrase: 'every line.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-14-bridging-atoms-bits',
    text: 'Bridging atoms and algorithms.',
    accentPhrase: 'and algorithms.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 19,
  },
  {
    id: 'eng-15-code-that-moves',
    text: 'Writing code that moves hardware.',
    accentPhrase: 'moves hardware.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-16-verified-under-load',
    text: 'Tested in theory. Proven in hardware.',
    accentPhrase: 'Proven in hardware.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-17-problem-first',
    text: 'First principles. Real solutions.',
    accentPhrase: 'Real solutions.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-18-next-iteration',
    text: 'Preparing the next iteration.',
    accentPhrase: 'next iteration.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-19-elegance-in-constraints',
    text: 'Finding elegance inside tight constraints.',
    accentPhrase: 'tight constraints.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-20-signals-into-insight',
    text: 'Turning raw signals into decisions.',
    accentPhrase: 'into decisions.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-21-edge-intelligence',
    text: 'Intelligence engineered for the edge.',
    accentPhrase: 'for the edge.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'eng-22-craft-and-rigor',
    text: 'Where craft meets computational rigor.',
    accentPhrase: 'computational rigor.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-23-Zero-fluff-architecture',
    text: 'Lean systems. Clear architecture.',
    accentPhrase: 'Clear architecture.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'eng-24-iterating-forward',
    text: 'Always one commit closer.',
    accentPhrase: 'commit closer.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 16,
  },
  {
    id: 'eng-25-shipping-real-work',
    text: 'Designed, wired, and shipped.',
    accentPhrase: 'and shipped.',
    category: 'engineering',
    kickerLabel: 'Engineering',
    priorityTier: 5,
    weight: 17,
  },

  // ============================================================================
  // 3. CREATIVE AND CINEMATIC (25 messages)
  // ============================================================================
  {
    id: 'cine-01-igniting-spark',
    text: 'Igniting the spark.',
    accentPhrase: 'the spark.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'cine-02-making-ideas-tangible',
    text: 'Making ideas tangible.',
    accentPhrase: 'ideas tangible.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'cine-03-something-interesting',
    text: 'Something interesting awaits.',
    accentPhrase: 'interesting awaits.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'cine-04-next-chapter-loading',
    text: 'The next chapter is loading.',
    accentPhrase: 'next chapter',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'cine-05-fresh-chapter-awaits',
    text: 'A fresh chapter awaits.',
    accentPhrase: 'fresh chapter',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 19,
  },
  {
    id: 'cine-06-setting-stage',
    text: 'Setting the stage for new work.',
    accentPhrase: 'new work.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'cine-07-curtain-rises',
    text: 'A quiet prologue before the work.',
    accentPhrase: 'before the work.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-08-ideas-in-motion',
    text: 'Ideas in motion.',
    accentPhrase: 'in motion.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'cine-09-beyond-the-obvious',
    text: 'Building beyond the obvious.',
    accentPhrase: 'beyond the obvious.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'cine-10-every-detail-counts',
    text: 'Every frame shaped with care.',
    accentPhrase: 'with care.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-11-stories-in-systems',
    text: 'Stories told through working systems.',
    accentPhrase: 'working systems.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-12-into-the-workshop',
    text: 'Step inside the workshop.',
    accentPhrase: 'the workshop.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'cine-13-imagination-wired',
    text: 'Imagination, wired into reality.',
    accentPhrase: 'into reality.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'cine-14-opening-archive',
    text: 'Opening the studio archive.',
    accentPhrase: 'studio archive.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-15-blueprint-to-life',
    text: 'Bringing the blueprint to life.',
    accentPhrase: 'to life.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'cine-16-curiosity-never-still',
    text: 'Curiosity never stands still.',
    accentPhrase: 'never stands still.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'cine-17-where-concepts-breathe',
    text: 'Where concepts take physical form.',
    accentPhrase: 'physical form.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-18-light-and-logic',
    text: 'Composed in light and logic.',
    accentPhrase: 'light and logic.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-19-turning-page',
    text: 'Turning to the first page.',
    accentPhrase: 'first page.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 16,
  },
  {
    id: 'cine-20-crafted-for-curious',
    text: 'Crafted for the curious eye.',
    accentPhrase: 'curious eye.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-21-in-pursuit-of-craft',
    text: 'In pursuit of enduring craft.',
    accentPhrase: 'enduring craft.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-22-unfolding-the-work',
    text: 'Unfolding the work ahead.',
    accentPhrase: 'work ahead.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-23-vision-in-focus',
    text: 'Bringing the vision into focus.',
    accentPhrase: 'into focus.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-24-sketch-to-system',
    text: 'From early sketch to living system.',
    accentPhrase: 'living system.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'cine-25-moment-before',
    text: 'The stillness before the spark.',
    accentPhrase: 'the spark.',
    category: 'creative_cinematic',
    kickerLabel: 'Prologue',
    priorityTier: 5,
    weight: 17,
  },

  // ============================================================================
  // 4. MINIMAL AND SOPHISTICATED (20 messages)
  // ============================================================================
  {
    id: 'min-01-little-progress',
    text: 'A little progress goes a long way.',
    accentPhrase: 'long way.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'min-02-less-noise',
    text: 'Less noise. More creation.',
    accentPhrase: 'More creation.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'min-03-great-things-start',
    text: 'Great things start somewhere.',
    accentPhrase: 'start somewhere.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 20,
  },
  {
    id: 'min-04-simplicity-is-earned',
    text: 'Simplicity is carefully earned.',
    accentPhrase: 'carefully earned.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'min-05-clarity-over-clutter',
    text: 'Clarity over clutter.',
    accentPhrase: 'over clutter.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'min-06-depth-in-details',
    text: 'Depth lives in the details.',
    accentPhrase: 'the details.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'min-07-quiet-precision',
    text: 'Quiet precision. Lasting work.',
    accentPhrase: 'Lasting work.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'min-08-ready-when-you-are',
    text: 'Ready when you are.',
    accentPhrase: 'when you are.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-09-form-follows-purpose',
    text: 'Form follows clear purpose.',
    accentPhrase: 'clear purpose.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-10-thoughtful-by-default',
    text: 'Thoughtful by default.',
    accentPhrase: 'by default.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-11-essential-only',
    text: 'Nothing extra. Everything essential.',
    accentPhrase: 'Everything essential.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'min-12-refined-through-iteration',
    text: 'Refined through quiet iteration.',
    accentPhrase: 'quiet iteration.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-13-substance-first',
    text: 'Substance before spectacle.',
    accentPhrase: 'before spectacle.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 18,
  },
  {
    id: 'min-14-measured-craft',
    text: 'Measured pace. Intentional craft.',
    accentPhrase: 'Intentional craft.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-15-connecting-dots',
    text: 'Connecting the dots.',
    accentPhrase: 'the dots.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-16-designed-to-endure',
    text: 'Designed to endure.',
    accentPhrase: 'to endure.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-17-calm-focus',
    text: 'Calm focus. Clear outcomes.',
    accentPhrase: 'Clear outcomes.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-18-Built-with-care',
    text: 'Built with patience and care.',
    accentPhrase: 'and care.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-19-precision-without-noise',
    text: 'Precision without the noise.',
    accentPhrase: 'without the noise.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 17,
  },
  {
    id: 'min-20-welcome-in',
    text: 'Welcome in. Take your time.',
    accentPhrase: 'Take your time.',
    category: 'minimal_sophisticated',
    kickerLabel: 'Editorial',
    priorityTier: 5,
    weight: 18,
  },

  // ============================================================================
  // 5. SEASONAL AND FESTIVE (20 messages — strictly date/month/season gated)
  // ============================================================================
  {
    id: 'seas-01-ny-new-look',
    text: 'New year. New look. New spark.',
    accentPhrase: 'New spark.',
    category: 'seasonal_festive',
    kickerLabel: 'New Year',
    priorityTier: 1,
    weight: 45,
    dateWindow: { startMonth: 12, startDay: 30, endMonth: 1, endDay: 10 },
    requiresVisualUpdate: true,
  },
  {
    id: 'seas-02-ny-same-curiosity',
    text: 'New year. Same relentless curiosity.',
    accentPhrase: 'relentless curiosity.',
    category: 'seasonal_festive',
    kickerLabel: 'New Year',
    priorityTier: 1,
    weight: 46,
    dateWindow: { startMonth: 12, startDay: 31, endMonth: 1, endDay: 10 },
  },
  {
    id: 'seas-03-ny-365-opportunities',
    text: '365 new opportunities to build.',
    accentPhrase: 'to build.',
    category: 'seasonal_festive',
    kickerLabel: 'New Year',
    priorityTier: 1,
    weight: 45,
    dateWindow: { startMonth: 1, startDay: 1, endMonth: 1, endDay: 12 },
  },
  {
    id: 'seas-04-ny-fresh-calendar',
    text: 'A fresh calendar. Bold new builds.',
    accentPhrase: 'new builds.',
    category: 'seasonal_festive',
    kickerLabel: 'New Year',
    priorityTier: 1,
    weight: 44,
    dateWindow: { startMonth: 1, startDay: 1, endMonth: 1, endDay: 14 },
  },
  {
    id: 'seas-05-year-end-december',
    text: 'December air. Year-end reflections.',
    accentPhrase: 'Year-end reflections.',
    category: 'seasonal_festive',
    kickerLabel: 'December Edition',
    priorityTier: 3,
    weight: 32,
    months: [12],
  },
  {
    id: 'seas-06-year-end-closing',
    text: 'Closing the year on a strong note.',
    accentPhrase: 'strong note.',
    category: 'seasonal_festive',
    kickerLabel: 'Year End',
    priorityTier: 3,
    weight: 32,
    dateWindow: { startMonth: 12, startDay: 1, endMonth: 12, endDay: 31 },
  },
  {
    id: 'seas-07-festive-holidays',
    text: 'Warm wishes for the festive season.',
    accentPhrase: 'festive season.',
    category: 'seasonal_festive',
    kickerLabel: 'Season’s Greetings',
    priorityTier: 2,
    weight: 36,
    dateWindow: { startMonth: 12, startDay: 18, endMonth: 12, endDay: 30 },
  },
  {
    id: 'seas-08-christmas-cheer',
    text: 'Peace, warmth, and holiday cheer.',
    accentPhrase: 'holiday cheer.',
    category: 'seasonal_festive',
    kickerLabel: 'Holiday Season',
    priorityTier: 2,
    weight: 38,
    dateWindow: { startMonth: 12, startDay: 23, endMonth: 12, endDay: 26 },
  },
  {
    id: 'seas-09-winter-focus',
    text: 'Crisp winter air. Warm studio focus.',
    accentPhrase: 'studio focus.',
    category: 'seasonal_festive',
    kickerLabel: 'Winter Season',
    priorityTier: 4,
    weight: 26,
    season: 'winter',
  },
  {
    id: 'seas-10-winter-evenings',
    text: 'Built during quiet winter days.',
    accentPhrase: 'winter days.',
    category: 'seasonal_festive',
    kickerLabel: 'Winter Season',
    priorityTier: 4,
    weight: 25,
    season: 'winter',
  },
  {
    id: 'seas-11-spring-momentum',
    text: 'Spring energy. Fresh ideas taking root.',
    accentPhrase: 'taking root.',
    category: 'seasonal_festive',
    kickerLabel: 'Spring Season',
    priorityTier: 4,
    weight: 26,
    season: 'spring',
  },
  {
    id: 'seas-12-spring-Horizons',
    text: 'New season. Brighter engineering horizons.',
    accentPhrase: 'engineering horizons.',
    category: 'seasonal_festive',
    kickerLabel: 'Spring Season',
    priorityTier: 4,
    weight: 25,
    season: 'spring',
  },
  {
    id: 'seas-13-summer-long-days',
    text: 'Long summer days for deep building.',
    accentPhrase: 'deep building.',
    category: 'seasonal_festive',
    kickerLabel: 'Summer Season',
    priorityTier: 4,
    weight: 26,
    season: 'summer',
  },
  {
    id: 'seas-14-summer-momentum',
    text: 'Summer momentum in full swing.',
    accentPhrase: 'full swing.',
    category: 'seasonal_festive',
    kickerLabel: 'Summer Season',
    priorityTier: 4,
    weight: 25,
    season: 'summer',
  },
  {
    id: 'seas-15-autumn-craft',
    text: 'Autumn clarity. Focused craftsmanship.',
    accentPhrase: 'Focused craftsmanship.',
    category: 'seasonal_festive',
    kickerLabel: 'Autumn Season',
    priorityTier: 4,
    weight: 26,
    season: 'autumn',
  },
  {
    id: 'seas-16-autumn-harvest',
    text: 'A season of shipping and refining.',
    accentPhrase: 'and refining.',
    category: 'seasonal_festive',
    kickerLabel: 'Autumn Season',
    priorityTier: 4,
    weight: 25,
    season: 'autumn',
  },
  {
    id: 'seas-17-diwali-lights',
    text: 'May bright ideas light the season.',
    accentPhrase: 'light the season.',
    category: 'seasonal_festive',
    kickerLabel: 'Festival of Lights',
    priorityTier: 2,
    weight: 38,
    dateWindow: { startMonth: 10, startDay: 28, endMonth: 11, endDay: 12 },
  },
  {
    id: 'seas-18-independence-day',
    text: 'Celebrating innovation and independent spirit.',
    accentPhrase: 'independent spirit.',
    category: 'seasonal_festive',
    kickerLabel: 'August 15',
    priorityTier: 2,
    weight: 38,
    dateWindow: { startMonth: 8, startDay: 14, endMonth: 8, endDay: 16 },
  },
  {
    id: 'seas-19-republic-day',
    text: 'Honoring progress, craft, and purpose.',
    accentPhrase: 'and purpose.',
    category: 'seasonal_festive',
    kickerLabel: 'January 26',
    priorityTier: 2,
    weight: 38,
    dateWindow: { startMonth: 1, startDay: 25, endMonth: 1, endDay: 27 },
  },
  {
    id: 'seas-20-fresh-update-shipped',
    text: 'Freshly updated. Ready for your review.',
    accentPhrase: 'your review.',
    category: 'seasonal_festive',
    kickerLabel: 'Portfolio Update',
    priorityTier: 2,
    weight: 36,
    requiresPortfolioUpdate: true,
  },

  // ============================================================================
  // 6. FIRST-TIME AND RETURNING VISITORS (15 messages — gated by visitorType)
  // ============================================================================
  // First-time visitors — 7
  {
    id: 'vis-01-first-introduce',
    text: 'Allow me to introduce my work.',
    accentPhrase: 'introduce my work.',
    category: 'visitor_status',
    kickerLabel: 'First Visit',
    priorityTier: 3,
    weight: 32,
    visitorType: 'first',
  },
  {
    id: 'vis-02-first-corner',
    text: 'Welcome to my corner of the web.',
    accentPhrase: 'corner of the web.',
    category: 'visitor_status',
    kickerLabel: 'First Visit',
    priorityTier: 3,
    weight: 32,
    visitorType: 'first',
  },
  {
    id: 'vis-03-first-glad-youre-here',
    text: 'First time here? Glad you stopped by.',
    accentPhrase: 'stopped by.',
    category: 'visitor_status',
    kickerLabel: 'First Visit',
    priorityTier: 3,
    weight: 30,
    visitorType: 'first',
  },
  {
    id: 'vis-04-first-what-ive-built',
    text: 'Here is what I have been building.',
    accentPhrase: 'been building.',
    category: 'visitor_status',
    kickerLabel: 'First Visit',
    priorityTier: 3,
    weight: 30,
    visitorType: 'first',
  },
  {
    id: 'vis-05-first-new-face',
    text: 'A new visitor. Make yourself at home.',
    accentPhrase: 'at home.',
    category: 'visitor_status',
    kickerLabel: 'First Visit',
    priorityTier: 3,
    weight: 28,
    visitorType: 'first',
  },
  {
    id: 'vis-06-first-nice-to-meet',
    text: 'Nice to meet you. Let us explore.',
    accentPhrase: 'Let us explore.',
    category: 'visitor_status',
    kickerLabel: 'First Visit',
    priorityTier: 3,
    weight: 28,
    visitorType: 'first',
  },
  {
    id: 'vis-07-first-curated-look',
    text: 'A curated look at my engineering work.',
    accentPhrase: 'engineering work.',
    category: 'visitor_status',
    kickerLabel: 'First Visit',
    priorityTier: 3,
    weight: 28,
    visitorType: 'first',
  },

  // Returning visitors — 8
  {
    id: 'vis-08-return-iteration',
    text: 'Back for another iteration?',
    accentPhrase: 'another iteration?',
    category: 'visitor_status',
    kickerLabel: 'Welcome Back',
    priorityTier: 3,
    weight: 32,
    visitorType: 'returning',
  },
  {
    id: 'vis-09-return-hello-explorer',
    text: 'Hello again, explorer.',
    accentPhrase: 'explorer.',
    category: 'visitor_status',
    kickerLabel: 'Welcome Back',
    priorityTier: 3,
    weight: 32,
    visitorType: 'returning',
  },
  {
    id: 'vis-10-return-welcome-back',
    text: 'Welcome back. Good to see you again.',
    accentPhrase: 'see you again.',
    category: 'visitor_status',
    kickerLabel: 'Welcome Back',
    priorityTier: 3,
    weight: 30,
    visitorType: 'returning',
  },
  {
    id: 'vis-11-return-familiar-face',
    text: 'Familiar face. Fresh perspective.',
    accentPhrase: 'Fresh perspective.',
    category: 'visitor_status',
    kickerLabel: 'Welcome Back',
    priorityTier: 3,
    weight: 29,
    visitorType: 'returning',
  },
  {
    id: 'vis-12-return-pick-up',
    text: 'Let us pick up where we left off.',
    accentPhrase: 'where we left off.',
    category: 'visitor_status',
    kickerLabel: 'Welcome Back',
    priorityTier: 3,
    weight: 28,
    visitorType: 'returning',
  },
  {
    id: 'vis-13-return-another-look',
    text: 'Back for another look around?',
    accentPhrase: 'look around?',
    category: 'visitor_status',
    kickerLabel: 'Welcome Back',
    priorityTier: 3,
    weight: 28,
    visitorType: 'returning',
  },
  {
    id: 'vis-14-return-still-building',
    text: 'Still building. Still refining.',
    accentPhrase: 'Still refining.',
    category: 'visitor_status',
    kickerLabel: 'Welcome Back',
    priorityTier: 3,
    weight: 28,
    visitorType: 'returning',
  },
  {
    id: 'vis-15-return-doors-open',
    text: 'The studio doors are always open.',
    accentPhrase: 'always open.',
    category: 'visitor_status',
    kickerLabel: 'Welcome Back',
    priorityTier: 3,
    weight: 27,
    visitorType: 'returning',
  },

  // ============================================================================
  // 7. CAREER WRAPPED CAMPAIGN (10 messages — gated by active Wrapped campaign)
  // ============================================================================
  {
    id: 'wrapped_have_you_explored',
    text: 'Have you explored my 2026 Wrapped?',
    accentPhrase: '2026 Wrapped?',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 38,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_countless_iterations',
    text: 'One year. Countless iterations.',
    accentPhrase: 'Countless iterations.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 38,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_2026_year',
    text: '2026 was quite a year.',
    accentPhrase: 'quite a year.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 38,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_one_experience',
    text: 'A whole year. One experience.',
    accentPhrase: 'One experience.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 38,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_engineering_unwrapped',
    text: 'The year in engineering, unwrapped.',
    accentPhrase: 'unwrapped.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 40,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_take_a_look',
    text: '2026 Wrapped is here. Take a look.',
    accentPhrase: 'Take a look.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 38,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_year_of_building',
    text: 'A year of building, ready to explore.',
    accentPhrase: 'ready to explore.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 36,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_annual_recap',
    text: 'The annual recap has arrived.',
    accentPhrase: 'has arrived.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 36,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_thirteen_chapters',
    text: 'Thirteen chapters of building in 2026.',
    accentPhrase: 'building in 2026.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 35,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },
  {
    id: 'wrapped_milestones_rewound',
    text: 'Every milestone from 2026, in one story.',
    accentPhrase: 'one story.',
    category: 'wrapped_campaign',
    kickerLabel: '2026 Career Wrapped',
    priorityTier: 2,
    weight: 35,
    campaignStartIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.startIst,
    campaignEndIst: LOADING_MESSAGE_CONFIG.wrappedCampaign.endIst,
    isWrappedPromo: true,
  },

  // ============================================================================
  // 8. PLAYFUL AND WITTY (10 messages)
  // ============================================================================
  {
    id: 'wit-01-curiosity-looks-good',
    text: 'Curiosity looks good on you.',
    accentPhrase: 'good on you.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 22,
  },
  {
    id: 'wit-02-caffeine-into-code',
    text: 'Turning caffeine into code.',
    accentPhrase: 'into code.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 22,
  },
  {
    id: 'wit-03-no-semicolons-harmed',
    text: 'No semicolons were harmed today.',
    accentPhrase: 'harmed today.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 20,
  },
  {
    id: 'wit-04-works-on-my-machine',
    text: 'Tested far beyond my own machine.',
    accentPhrase: 'my own machine.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 20,
  },
  {
    id: 'wit-05-powered-by-tea-and-cpp',
    text: 'Powered by curiosity and strong coffee.',
    accentPhrase: 'strong coffee.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 20,
  },
  {
    id: 'wit-06-zero-bugs-invited',
    text: 'Zero bugs were invited to this build.',
    accentPhrase: 'this build.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 19,
  },
  {
    id: 'wit-07-Blink-and-its-ready',
    text: 'Faster than an unindexed query.',
    accentPhrase: 'unindexed query.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 19,
  },
  {
    id: 'wit-08-human-written',
    text: 'Handcrafted by a very real human.',
    accentPhrase: 'real human.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 20,
  },
  {
    id: 'wit-09-soldering-iron-cooled',
    text: 'The soldering iron has safely cooled.',
    accentPhrase: 'safely cooled.',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 19,
  },
  {
    id: 'wit-10-good-taste',
    text: 'You have excellent taste in portfolios.',
    accentPhrase: 'excellent taste',
    category: 'playful_witty',
    kickerLabel: 'Welcome',
    priorityTier: 4,
    weight: 20,
  },
];

export function getLocalTimeBucket(now: Date = new Date()): TimeOfDayBucket {
  const hour = now.getHours();
  if (hour >= 4 && hour < 7) return 'early_morning';
  if (hour >= 7 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'late_night';
}

export function getVisitorTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  } catch {
    return 'Local';
  }
}

export function isSouthernHemisphereTimezone(tz: string): boolean {
  const southernMarkers = [
    'Australia/',
    'Pacific/Auckland',
    'America/Argentina',
    'America/Sao_Paulo',
    'America/Santiago',
    'Africa/Johannesburg',
  ];
  return southernMarkers.some((prefix) => tz.startsWith(prefix));
}

export function getLocalSeason(now: Date = new Date()): SeasonBucket {
  const month = now.getMonth() + 1; // 1-12
  const southern = isSouthernHemisphereTimezone(getVisitorTimezone());

  if (month === 12 || month === 1 || month === 2) {
    return southern ? 'summer' : 'winter';
  }
  if (month >= 3 && month <= 5) {
    return southern ? 'autumn' : 'spring';
  }
  if (month >= 6 && month <= 8) {
    return southern ? 'winter' : 'summer';
  }
  return southern ? 'spring' : 'autumn';
}

export function isDateWithinWindow(window: DateWindow, now: Date = new Date()): boolean {
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const currentVal = month * 100 + day;
  const startVal = window.startMonth * 100 + window.startDay;
  const endVal = window.endMonth * 100 + window.endDay;

  if (startVal <= endVal) {
    return currentVal >= startVal && currentVal <= endVal;
  }
  // Cross-year window (e.g. Dec 30 -> Jan 10)
  return currentVal >= startVal || currentVal <= endVal;
}

export function isCampaignWindowActiveIst(
  startIst?: string,
  endIst?: string,
  now: Date = new Date()
): boolean {
  if (!startIst || !endIst) return true;
  const startMs = Date.parse(startIst);
  const endMs = Date.parse(endIst);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return false;
  const nowMs = now.getTime();
  return nowMs >= startMs && nowMs <= endMs;
}

export function isNewYearCampaignActive(now: Date = new Date()): boolean {
  return isCampaignWindowActiveIst(
    LOADING_MESSAGE_CONFIG.newYearCampaign.startIst,
    LOADING_MESSAGE_CONFIG.newYearCampaign.endIst,
    now
  );
}

export function isWrappedCampaignActive(now: Date = new Date()): boolean {
  return isWrappedCampaignBannerActive(now);
}
