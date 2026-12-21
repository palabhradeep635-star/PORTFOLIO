import { useMemo } from 'react';
import {
  LOADING_MESSAGES,
  LOADING_MESSAGE_CONFIG,
  LoadingMessageDefinition,
  getLocalSeason,
  getLocalTimeBucket,
  isCampaignWindowActiveIst,
  isDateWithinWindow,
  isWrappedCampaignActive,
} from './loadingMessages';

const VISITED_STORAGE_KEY = 'ap_portfolio_has_visited_v1';
const RECENT_MESSAGES_STORAGE_KEY = 'ap_portfolio_recent_loader_msgs_v2';
const SESSION_LAST_MESSAGE_KEY = 'ap_portfolio_session_last_msg_v2';
const RECENT_WRAPPED_MESSAGES_STORAGE_KEY = 'ap_wrapped_recent_loader_msgs_v2';
export const MAX_RECENT_HISTORY = 20;

export interface SelectedLoadingMessage {
  message: LoadingMessageDefinition;
  isFirstVisit: boolean;
  localTimeLabel: string;
  wrappedCampaignActive: boolean;
}

export function getRecentMessageIds(
  storageKey: string = RECENT_MESSAGES_STORAGE_KEY
): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x) => typeof x === 'string').slice(0, MAX_RECENT_HISTORY)
      : [];
  } catch {
    return [];
  }
}

export function recordDisplayedMessageId(
  id: string,
  storageKey: string = RECENT_MESSAGES_STORAGE_KEY
): void {
  try {
    const recent = getRecentMessageIds(storageKey).filter((item) => item !== id);
    recent.unshift(id);
    window.localStorage.setItem(
      storageKey,
      JSON.stringify(recent.slice(0, MAX_RECENT_HISTORY))
    );
    window.sessionStorage.setItem(SESSION_LAST_MESSAGE_KEY, id);
  } catch {
    // Ignore storage quota or private browsing restrictions gracefully
  }
}

let cachedVisitorFirstVisitSession: boolean | null = null;

function detectAndMarkVisitorStatus(): boolean {
  if (cachedVisitorFirstVisitSession !== null) {
    return cachedVisitorFirstVisitSession;
  }
  try {
    const visited = window.localStorage.getItem(VISITED_STORAGE_KEY);
    if (!visited) {
      window.localStorage.setItem(VISITED_STORAGE_KEY, '1');
      cachedVisitorFirstVisitSession = true;
      return true;
    }
    cachedVisitorFirstVisitSession = false;
    return false;
  } catch {
    cachedVisitorFirstVisitSession = false;
    return false;
  }
}

export function formatBrowserLocalTime(now: Date): string {
  try {
    const weekday = new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
    }).format(now);
    const time = new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(now);
    return `${weekday} · ${time}`;
  } catch {
    return 'Local Time';
  }
}

/**
 * Evaluates whether a greeting is contextually eligible right now.
 * Strictly blocks:
 * - Morning greetings at night (or any mismatched timeBucket)
 * - Expired campaign messages
 * - Irrelevant festival or seasonal greetings outside their month/date/season window
 * - Announcements about visual/portfolio updates that have not happened
 * - First-time greetings for returning visitors and vice versa
 */
export function isGreetingEligible(
  msg: LoadingMessageDefinition,
  options: {
    now: Date;
    isFirstVisit: boolean;
    allowWrappedPromoInDefaultLoader: boolean;
  }
): boolean {
  const { now, isFirstVisit, allowWrappedPromoInDefaultLoader } = options;

  // 1. Visual or portfolio update gate
  if (msg.requiresVisualUpdate && !LOADING_MESSAGE_CONFIG.hasRecentVisualUpdate) {
    return false;
  }
  if (
    msg.requiresPortfolioUpdate &&
    !LOADING_MESSAGE_CONFIG.hasRecentPortfolioUpdate
  ) {
    return false;
  }

  // 2. Campaign ISO timestamp window gate (Career Wrapped / New Year)
  if (msg.campaignStartIst || msg.campaignEndIst) {
    if (
      !isCampaignWindowActiveIst(msg.campaignStartIst, msg.campaignEndIst, now)
    ) {
      return false;
    }
  }

  // 3. Career Wrapped campaign gate
  if (msg.category === 'wrapped_campaign') {
    if (!allowWrappedPromoInDefaultLoader || !isWrappedCampaignActive(now)) {
      return false;
    }
  }

  // 4. First-time vs returning visitor gate
  if (msg.visitorType === 'first' && !isFirstVisit) {
    return false;
  }
  if (msg.visitorType === 'returning' && isFirstVisit) {
    return false;
  }

  // 5. Strict local time-of-day bucket gate (never show morning greetings at night)
  const localBucket = getLocalTimeBucket(now);
  if (msg.timeBucket && msg.timeBucket !== localBucket) {
    return false;
  }

  // 6. Strict day-of-week gate
  const localDayOfWeek = now.getDay();
  if (msg.daysOfWeek && !msg.daysOfWeek.includes(localDayOfWeek)) {
    return false;
  }

  // 7. Strict month gate (1-12)
  const currentMonth = now.getMonth() + 1;
  if (msg.months && !msg.months.includes(currentMonth)) {
    return false;
  }

  // 8. Strict festival / occasion date window gate
  if (msg.dateWindow && !isDateWithinWindow(msg.dateWindow, now)) {
    return false;
  }

  // 9. Strict hemisphere-aware season gate
  if (msg.season && msg.season !== getLocalSeason(now)) {
    return false;
  }

  return true;
}

/**
 * Selects exclusively from the Career Wrapped 2026 campaign greetings
 * for the standalone Career Wrapped poster loader.
 */
export function selectWrappedGreetingMessage(
  now: Date = new Date()
): SelectedLoadingMessage {
  const wrappedPool = LOADING_MESSAGES.filter(
    (msg) => msg.category === 'wrapped_campaign'
  );
  const recentWrappedIds = getRecentMessageIds(
    RECENT_WRAPPED_MESSAGES_STORAGE_KEY
  );

  const nonRepeated = wrappedPool.filter(
    (msg) => !recentWrappedIds.slice(0, 6).includes(msg.id)
  );
  const candidatePool =
    nonRepeated.length > 0
      ? nonRepeated
      : wrappedPool.filter((msg) => msg.id !== recentWrappedIds[0]);
  const finalPool = candidatePool.length > 0 ? candidatePool : wrappedPool;

  const totalWeight = finalPool.reduce((sum, msg) => sum + msg.weight, 0);
  let cursor = Math.random() * totalWeight;
  let chosen = finalPool[0];

  for (const msg of finalPool) {
    cursor -= msg.weight;
    if (cursor <= 0) {
      chosen = msg;
      break;
    }
  }

  recordDisplayedMessageId(chosen.id, RECENT_WRAPPED_MESSAGES_STORAGE_KEY);

  return {
    message: chosen,
    isFirstVisit: false,
    localTimeLabel: formatBrowserLocalTime(now),
    wrappedCampaignActive: true,
  };
}

/**
 * Selects a context-aware greeting using weighted randomization with contextual priority,
 * preventing repetition across the last 20 visits.
 */
export function selectContextAwareMessage(
  now: Date = new Date(),
  additionalExcludeIds: string[] = []
): SelectedLoadingMessage {
  const isFirstVisit = detectAndMarkVisitorStatus();
  const wrappedActive = isWrappedCampaignActive(now);
  const recentIds = getRecentMessageIds();
  const lastSessionId = (() => {
    try {
      return window.sessionStorage.getItem(SESSION_LAST_MESSAGE_KEY);
    } catch {
      return null;
    }
  })();

  const excludedSet = new Set<string>([
    ...recentIds.slice(0, MAX_RECENT_HISTORY),
    ...additionalExcludeIds,
  ]);
  if (lastSessionId) {
    excludedSet.add(lastSessionId);
  }

  const eligible = LOADING_MESSAGES.filter((msg) =>
    isGreetingEligible(msg, {
      now,
      isFirstVisit,
      allowWrappedPromoInDefaultLoader: wrappedActive,
    })
  );

  // Exclude all greetings shown in the last 20 visits
  const nonRepeated = eligible.filter((msg) => !excludedSet.has(msg.id));

  const candidatePool =
    nonRepeated.length > 0
      ? nonRepeated
      : eligible.filter(
          (msg) =>
            msg.id !== recentIds[0] &&
            msg.id !== lastSessionId &&
            !additionalExcludeIds.includes(msg.id)
        );

  const finalPool = candidatePool.length > 0 ? candidatePool : eligible;

  const tierMultiplier: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 3.6, // New Year / Special Day exact window
    2: 2.2, // Active Career Wrapped / Festive window
    3: 1.85, // Time-of-day & First-time / Returning visitor match
    4: 1.35, // Seasonal & Witty match
    5: 1.0, // Core Engineering, Creative & Minimal evergreens
  };

  const weightedCandidates = finalPool.map((msg) => {
    const firstVisitBonus =
      isFirstVisit && msg.visitorType === 'first' ? 1.4 : 1.0;
    const timeMatchBonus = msg.timeBucket ? 1.25 : 1.0;
    const effectiveWeight =
      msg.weight *
      tierMultiplier[msg.priorityTier] *
      firstVisitBonus *
      timeMatchBonus;
    return { msg, effectiveWeight };
  });

  const totalWeight = weightedCandidates.reduce(
    (sum, item) => sum + item.effectiveWeight,
    0
  );
  let cursor = Math.random() * totalWeight;
  let chosen = weightedCandidates[0].msg;

  for (const item of weightedCandidates) {
    cursor -= item.effectiveWeight;
    if (cursor <= 0) {
      chosen = item.msg;
      break;
    }
  }

  recordDisplayedMessageId(chosen.id);

  return {
    message: chosen,
    isFirstVisit,
    localTimeLabel: formatBrowserLocalTime(now),
    wrappedCampaignActive: wrappedActive,
  };
}

export function useLoadingMessage(): SelectedLoadingMessage {
  return useMemo(() => selectContextAwareMessage(new Date()), []);
}

export function useWrappedLoadingMessage(): SelectedLoadingMessage {
  return useMemo(() => selectWrappedGreetingMessage(new Date()), []);
}
