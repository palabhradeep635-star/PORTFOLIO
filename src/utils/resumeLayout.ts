export interface ResumeExperienceItem {
  role: string;
  organization: string;
  period: string;
  summary: string;
  highlights: string[];
}

export interface ResumeCertificationItem {
  title: string;
  issuer: string;
  date: string;
  detail: string;
  featured?: boolean;
}

export interface LiveResumeTelemetry {
  syncedLive: boolean;
  dsaTotal: number | null;
  easySolved: number | null;
  mediumSolved: number | null;
  hardSolved: number | null;
  dsaStreak: number | null;
  dsaMaxStreak: number | null;
  cfHandle: string | null;
  cfRating: number | null;
  cfMaxRating: number | null;
  cfRank: string | null;
  cfSolved: number | null;
  githubContributions: number | null;
  githubRepos: number | null;
  topTopics: string[];
}

export interface PillLayoutItem {
  label: string;
  xOffsetMm: number;
  widthMm: number;
}

export interface StackedBarSegment {
  key: 'easy' | 'medium' | 'hard';
  count: number;
  widthMm: number;
}

/**
 * Replaces non-WinAnsi Unicode symbols that jsPDF's built-in Helvetica font
 * cannot render cleanly, keeping PDF copy crisp and ATS-parseable.
 */
export function sanitizePdfText(input: string): string {
  return input
    .replace(/×/g, 'x')
    .replace(/→/g, '->')
    .replace(/↗/g, '')
    .replace(/★/g, '*')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/—/g, ' - ')
    .replace(/–/g, '-')
    .replace(/·/g, ' | ')
    .replace(/•/g, '-')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips protocol and trailing slash so profile links read cleanly on paper
 * while remaining clickable full URLs in the PDF annotation layer.
 */
export function formatDisplayUrl(url: string): string {
  return url
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/\/+$/, '');
}

/**
 * Computes safe maximum width for a left-aligned heading when a right-aligned
 * metadata label shares the same baseline row.
 */
export function computeLeftColumnWidth(
  contentWidthMm: number,
  rightTextWidthMm: number,
  minGapMm = 6
): number {
  return Math.max(40, contentWidthMm - Math.max(0, rightTextWidthMm) - minGapMm);
}

/**
 * Determines whether the next block should start cleanly at the top of a new page.
 */
export function shouldStartNewPage(
  currentY: number,
  neededHeight: number,
  pageHeightMm: number,
  bottomMarginMm: number
): boolean {
  return currentY + neededHeight > pageHeightMm - bottomMarginMm;
}

/**
 * Packs variable-width pill tags into crisp horizontal rows that never overflow
 * the given container width.
 */
export function computeTagPillRows(
  labels: string[],
  measureTextMm: (text: string) => number,
  maxWidthMm: number,
  paddingXMm = 2.1,
  gapXMm = 1.6
): PillLayoutItem[][] {
  const rows: PillLayoutItem[][] = [];
  let currentRow: PillLayoutItem[] = [];
  let cursorX = 0;

  for (const raw of labels) {
    const label = sanitizePdfText(raw);
    if (!label) continue;
    const widthMm = Math.min(maxWidthMm, measureTextMm(label) + paddingXMm * 2);

    if (currentRow.length > 0 && cursorX + widthMm > maxWidthMm) {
      rows.push(currentRow);
      currentRow = [];
      cursorX = 0;
    }

    currentRow.push({ label, xOffsetMm: cursorX, widthMm });
    cursorX += widthMm + gapXMm;
  }

  if (currentRow.length > 0) {
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Computes exact proportional widths for a stacked Easy / Medium / Hard bar.
 */
export function computeStackedBarSegments(
  easy: number,
  medium: number,
  hard: number,
  totalWidthMm: number
): StackedBarSegment[] {
  const safeEasy = Math.max(0, Math.round(easy || 0));
  const safeMed = Math.max(0, Math.round(medium || 0));
  const safeHard = Math.max(0, Math.round(hard || 0));
  const total = safeEasy + safeMed + safeHard;
  if (total <= 0 || totalWidthMm <= 0) return [];

  const segments: StackedBarSegment[] = [];
  const entries: Array<{ key: 'easy' | 'medium' | 'hard'; count: number }> = [
    { key: 'easy', count: safeEasy },
    { key: 'medium', count: safeMed },
    { key: 'hard', count: safeHard }
  ];

  let usedWidth = 0;
  const nonZero = entries.filter((e) => e.count > 0);
  nonZero.forEach((entry, idx) => {
    const isLast = idx === nonZero.length - 1;
    const rawWidth = isLast
      ? Math.max(0, totalWidthMm - usedWidth)
      : Math.max(1.2, (entry.count / total) * totalWidthMm);
    const widthMm = Math.min(totalWidthMm - usedWidth, rawWidth);
    usedWidth += widthMm;
    segments.push({ key: entry.key, count: entry.count, widthMm });
  });

  return segments;
}

/**
 * Normalizes optional live telemetry API payloads into a clean Resume structure.
 */
export function mergeLiveTelemetry(
  dsa: {
    totalSolved?: number | null;
    easySolved?: number | null;
    mediumSolved?: number | null;
    hardSolved?: number | null;
    streak?: number | null;
    maxStreak?: number | null;
    topicBreakdown?: { topic?: string; name?: string; count?: number; total?: number }[];
  } | null,
  cf: {
    handle?: string | null;
    rating?: number | null;
    maxRating?: number | null;
    rank?: string | null;
    totalSolved?: number | null;
  } | null,
  gh: {
    totalContributions?: number | null;
    publicRepos?: number | null;
  } | null
): LiveResumeTelemetry {
  const hasDsa = typeof dsa?.totalSolved === 'number' && dsa.totalSolved > 0;
  const hasCf = typeof cf?.totalSolved === 'number' || typeof cf?.rating === 'number';
  const hasGh =
    typeof gh?.totalContributions === 'number' || typeof gh?.publicRepos === 'number';

  const topTopics = Array.isArray(dsa?.topicBreakdown)
    ? dsa.topicBreakdown
        .map((t) => ({
          label: sanitizePdfText(t.topic || t.name || ''),
          score: Number(t.count ?? t.total ?? 0)
        }))
        .filter((t) => t.label.length > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map((t) => t.label)
    : [];

  return {
    syncedLive: Boolean(hasDsa || hasCf || hasGh),
    dsaTotal: hasDsa ? dsa!.totalSolved! : null,
    easySolved: typeof dsa?.easySolved === 'number' ? dsa.easySolved : null,
    mediumSolved: typeof dsa?.mediumSolved === 'number' ? dsa.mediumSolved : null,
    hardSolved: typeof dsa?.hardSolved === 'number' ? dsa.hardSolved : null,
    dsaStreak: typeof dsa?.streak === 'number' ? dsa.streak : null,
    dsaMaxStreak: typeof dsa?.maxStreak === 'number' ? dsa.maxStreak : null,
    cfHandle: cf?.handle ?? null,
    cfRating: typeof cf?.rating === 'number' ? cf.rating : null,
    cfMaxRating: typeof cf?.maxRating === 'number' ? cf.maxRating : null,
    cfRank: cf?.rank ?? null,
    cfSolved: typeof cf?.totalSolved === 'number' ? cf.totalSolved : null,
    githubContributions:
      typeof gh?.totalContributions === 'number' ? gh.totalContributions : null,
    githubRepos: typeof gh?.publicRepos === 'number' ? gh.publicRepos : null,
    topTopics
  };
}

/**
 * Verified leadership & fieldwork entries mirroring the live portfolio timeline.
 */
export const RESUME_EXPERIENCE: ResumeExperienceItem[] = [
  {
    role: 'B2B Operations Lead',
    organization: 'Team Zevrae',
    period: 'Early 2026',
    summary:
      'Directed commercial pivot from direct-to-consumer sales to institutional B2B apparel fulfillment.',
    highlights: [
      'Delivered 5,000+ apparel units across bulk college and corporate orders.',
      'Managed client outreach, vendor coordination, pricing, and on-time dispatch workflows.'
    ]
  },
  {
    role: 'Social Intern & Field Volunteer',
    organization: 'Chandigarh University / Red Cross Society',
    period: 'Summer 2026',
    summary: 'Completed 60 verified hours of rural immersion and civic engineering fieldwork.',
    highlights: [
      'Collaborated with local community coordinators on field logistics and awareness drives.'
    ]
  }
];

/**
 * Curated verified credentials mirroring the portfolio's 20-certificate gallery.
 */
export const RESUME_CERTIFICATIONS: ResumeCertificationItem[] = [
  {
    title: 'Azure AI Fundamentals (AI-900)',
    issuer: 'Microsoft',
    date: '2026',
    detail: 'Cloud AI, Computer Vision & NLP workloads',
    featured: true
  },
  {
    title: 'Azure Fundamentals (AZ-900)',
    issuer: 'Microsoft',
    date: 'May 2026',
    detail: 'Exam score 742 · Cloud architecture & governance',
    featured: true
  },
  {
    title: 'Generative AI & Azure OpenAI',
    issuer: 'Microsoft Azure',
    date: '2026',
    detail: 'Transformer models & prompt safety'
  },
  {
    title: 'Computer Vision & NLP on Azure',
    issuer: 'Microsoft Azure',
    date: '2026',
    detail: 'AI Vision classification & Language APIs'
  },
  {
    title: 'MLOps, Responsible AI & Cloud Security',
    issuer: 'Microsoft',
    date: '2026',
    detail: 'Automated ML & Entra ID zero-trust governance'
  },
  {
    title: 'Prompt Engineering & AI Agents',
    issuer: 'Vanderbilt University',
    date: '2026',
    detail: 'LLM reasoning & multi-step workflows'
  },
  {
    title: 'API Architecture & Data Science',
    issuer: 'BITS Pilani',
    date: '2026',
    detail: 'RESTful telemetry & statistical modeling'
  },
  {
    title: 'Smart Wardrobe Patent Filing',
    issuer: 'Chandigarh University',
    date: '2026',
    detail: 'CU IP Cell · ESP32 + MicroPython + RFID',
    featured: true
  },
  {
    title: 'Problem Solving & 30 Days of Code',
    issuer: 'HackerRank',
    date: '2026',
    detail: '4* Gold Badge · Verified DSA track'
  },
  {
    title: 'Java (OOP) & C Systems Programming',
    issuer: 'HackerRank',
    date: '2025 - 2026',
    detail: '3* Java & 3* C language badges'
  }
];
