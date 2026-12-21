export type TimeOfDayPeriod =
  | 'early_morning'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night'
  | 'late_night';

export interface GreetingContext {
  now?: Date;
  timeZone?: string;
  locale?: string;
  visitCount?: number;
  isOffline?: boolean;
  isMobile?: boolean;
}

const VISIT_COUNT_KEY = 'ap_portfolio_visit_count_v1';
const VISIT_SESSION_KEY = 'ap_portfolio_visit_session_v1';

const TIME_GREETINGS: Record<TimeOfDayPeriod, readonly string[]> = {
  early_morning: ['Early riser', 'Good morning', 'Fresh start'],
  morning: ['Good morning', 'Bright morning', 'Welcome in'],
  afternoon: ['Good afternoon', 'Midday check-in', 'Welcome in'],
  evening: ['Good evening', 'Quiet evening', 'Welcome in'],
  night: ['Good night', 'Evening owl', 'Welcome in'],
  late_night: ['Still awake?', 'Hello, night owl', 'Quiet hours']
};

const INDIA_TIMEZONES = new Set(['Asia/Kolkata', 'Asia/Calcutta']);

export function getTimeOfDayPeriod(hour24: number): TimeOfDayPeriod {
  const normalized = ((Math.floor(hour24) % 24) + 24) % 24;
  if (normalized >= 5 && normalized < 8) return 'early_morning';
  if (normalized >= 8 && normalized < 12) return 'morning';
  if (normalized >= 12 && normalized < 17) return 'afternoon';
  if (normalized >= 17 && normalized < 21) return 'evening';
  if (normalized >= 21 || normalized === 0) return 'night';
  return 'late_night';
}

export function getLocalHour24(date: Date = new Date(), timeZone?: string): number {
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      ...(timeZone ? { timeZone } : {}),
      hour: '2-digit',
      hour12: false
    });
    const parsed = Number.parseInt(formatter.format(date), 10);
    if (!Number.isFinite(parsed)) return date.getHours();
    return parsed === 24 ? 0 : parsed % 24;
  } catch {
    return date.getHours();
  }
}

export function getIstHour24(date: Date = new Date()): number {
  return getLocalHour24(date, 'Asia/Kolkata');
}

function getLocalDateParts(
  date: Date,
  timeZone?: string
): { hour: number; month: number; day: number; weekday: string } {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      ...(timeZone ? { timeZone } : {}),
      hour: '2-digit',
      hour12: false,
      month: 'numeric',
      day: 'numeric',
      weekday: 'short'
    });
    const parts = formatter.formatToParts(date);
    const readNum = (type: Intl.DateTimeFormatPartTypes, fallback: number) => {
      const value = parts.find((p) => p.type === type)?.value;
      const parsed = value ? Number.parseInt(value, 10) : NaN;
      return Number.isFinite(parsed) ? parsed : fallback;
    };
    const rawHour = readNum('hour', date.getHours());
    return {
      hour: rawHour === 24 ? 0 : rawHour % 24,
      month: readNum('month', date.getMonth() + 1),
      day: readNum('day', date.getDate()),
      weekday: parts.find((p) => p.type === 'weekday')?.value || ''
    };
  } catch {
    const fallbackWeekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return {
      hour: date.getHours(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      weekday: fallbackWeekdays[date.getDay()] || ''
    };
  }
}

export function extractCityFromTimeZone(timeZone?: string): string | null {
  if (!timeZone || typeof timeZone !== 'string') return null;
  if (timeZone.startsWith('Etc/') || timeZone === 'UTC' || timeZone === 'GMT') {
    return null;
  }
  const segments = timeZone.split('/').filter(Boolean);
  if (segments.length < 2) return null;
  const rawCity = segments[segments.length - 1].replace(/_/g, ' ').trim();
  if (!rawCity) return null;
  if (rawCity === 'Kolkata' || rawCity === 'Calcutta') return 'India';
  return rawCity;
}

function getLocationGreetings(
  timeZone: string | undefined,
  locale: string | undefined,
  period: TimeOfDayPeriod
): string[] {
  const tz = (timeZone || '').trim();
  const lang = (locale || '').toLowerCase().split('-')[0];
  const isIndia = INDIA_TIMEZONES.has(tz) || (locale || '').toLowerCase().endsWith('-in');
  const isEveningOrNight = period === 'evening' || period === 'night' || period === 'late_night';
  const isMorning = period === 'early_morning' || period === 'morning';

  const result: string[] = [];

  if (lang === 'bn') {
    result.push('Nomoshkar');
    result.push(isMorning ? 'Shubho sokal' : isEveningOrNight ? 'Shubho sondha' : 'Shubho dupur');
  } else if (isIndia || lang === 'hi') {
    result.push('Nomoshkar');
    result.push('Namaste');
  } else if (tz === 'Asia/Tokyo' || lang === 'ja') {
    result.push(isMorning ? 'Ohayou' : isEveningOrNight ? 'Konbanwa' : 'Konnichiwa');
  } else if (tz === 'Asia/Seoul' || lang === 'ko') {
    result.push('Annyeong');
  } else if (tz === 'Europe/Paris' || lang === 'fr') {
    result.push(isEveningOrNight ? 'Bonsoir' : 'Bonjour');
  } else if (tz === 'Europe/Berlin' || lang === 'de') {
    result.push(isEveningOrNight ? 'Guten Abend' : 'Guten Tag');
  } else if (tz === 'Europe/Madrid' || lang === 'es') {
    result.push(isMorning ? 'Buenos días' : isEveningOrNight ? 'Buenas noches' : 'Buenas tardes');
  } else if (tz === 'Europe/Rome' || lang === 'it') {
    result.push(isEveningOrNight ? 'Buonasera' : isMorning ? 'Buongiorno' : 'Ciao');
  } else if (tz.startsWith('Australia/')) {
    result.push("G'day");
  } else if (tz === 'Pacific/Auckland') {
    result.push('Kia ora');
  } else if (tz === 'Asia/Dubai' || tz === 'Asia/Riyadh' || lang === 'ar') {
    result.push('Marhaba');
  }

  const city = extractCityFromTimeZone(tz);
  if (city === 'India') {
    if (!result.includes('Nomoshkar')) result.push('Nomoshkar');
  } else if (city) {
    result.push(`Hello, ${city}`);
    result.push('Across timezones');
  }

  return result;
}

function getSituationGreetings(params: {
  month: number;
  day: number;
  weekday: string;
  period: TimeOfDayPeriod;
  visitCount: number;
  isOffline: boolean;
  isMobile: boolean;
  isIndia: boolean;
}): string[] {
  const { month, day, weekday, period, visitCount, isOffline, isMobile, isIndia } = params;
  const result: string[] = [];

  // Highest-priority live situation: offline reading
  if (isOffline) {
    result.push('Browsing offline');
  }

  // Calendar / seasonal moments
  if ((month === 12 && day >= 31) || (month === 1 && day <= 2)) {
    result.push('Happy New Year');
  } else if (month === 12 && day >= 24 && day <= 26) {
    result.push("Season's greetings");
  } else if (month === 12 && day >= 15 && day <= 30) {
    result.push('Closing the year strong');
  } else if (isIndia && month === 8 && day === 15) {
    result.push('Happy Independence Day');
  }

  // Returning visitor awareness
  if (visitCount >= 5) {
    result.push("Always glad you're back");
  } else if (visitCount >= 2) {
    result.push('Welcome back');
  }

  // Day-of-week situation
  if (weekday === 'Mon' && (period === 'early_morning' || period === 'morning')) {
    result.push('Happy Monday');
  } else if (weekday === 'Fri' && (period === 'afternoon' || period === 'evening')) {
    result.push('Happy Friday');
  } else if (weekday === 'Sat' || weekday === 'Sun') {
    result.push('Slow weekend browse');
  } else if (period === 'late_night') {
    result.push('Late-night coding?');
  }

  // Device situation
  if (isMobile) {
    result.push('Browsing on mobile');
  }

  return result;
}

export function getDynamicGreetings(dateOrContext: Date | GreetingContext = new Date()): string[] {
  const ctx: GreetingContext =
    dateOrContext instanceof Date ? { now: dateOrContext, timeZone: 'Asia/Kolkata' } : dateOrContext;

  const now = ctx.now ?? new Date();
  const timeZone = ctx.timeZone;
  const locale = ctx.locale;
  const visitCount = ctx.visitCount ?? 1;
  const isOffline = Boolean(ctx.isOffline);
  const isMobile = Boolean(ctx.isMobile);
  const isIndia =
    INDIA_TIMEZONES.has((timeZone || '').trim()) ||
    (locale || '').toLowerCase().endsWith('-in');

  const { hour, month, day, weekday } = getLocalDateParts(now, timeZone);
  const period = getTimeOfDayPeriod(hour);

  const timeList = TIME_GREETINGS[period];
  const situationList = getSituationGreetings({
    month,
    day,
    weekday,
    period,
    visitCount,
    isOffline,
    isMobile,
    isIndia
  });
  const locationList = getLocationGreetings(timeZone, locale, period);

  // Interleave primary time greeting, live situation, authentic location greeting, then remaining context
  const ordered: string[] = [
    timeList[0],
    ...situationList.slice(0, 2),
    ...locationList.slice(0, 2),
    ...timeList.slice(1),
    ...situationList.slice(2),
    ...locationList.slice(2)
  ];

  // Deduplicate while preserving order
  const unique: string[] = [];
  for (const item of ordered) {
    const clean = item.trim();
    if (clean && !unique.includes(clean)) {
      unique.push(clean);
    }
  }

  return unique.slice(0, 6);
}

export function getNextGreetingIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (Math.max(0, currentIndex) + 1) % total;
}

export function recordAndGetVisitCount(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(VISIT_COUNT_KEY);
    const prev = raw ? Number.parseInt(raw, 10) : 0;
    const safePrev = Number.isFinite(prev) && prev >= 0 ? prev : 0;

    // Count once per browser tab session so React StrictMode doesn't double-increment
    if (window.sessionStorage.getItem(VISIT_SESSION_KEY) === '1') {
      return Math.max(1, safePrev);
    }

    const next = safePrev + 1;
    window.localStorage.setItem(VISIT_COUNT_KEY, String(next));
    window.sessionStorage.setItem(VISIT_SESSION_KEY, '1');
    return next;
  } catch {
    return 1;
  }
}
