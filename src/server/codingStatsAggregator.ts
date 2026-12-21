export interface KVStoreAdapter {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export type SyncStatus = 'live' | 'cached' | 'verified_snapshot';

export interface ActivityDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface LeetCodePlatformData {
  platform: 'leetcode';
  username: string;
  profileUrl: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  totalEasy: number;
  totalMedium: number;
  totalHard: number;
  totalQuestions: number;
  ranking: number | null;
  reputation: number;
  acceptanceRate: number | null;
  totalSubmissions: number;
  activeDays: number;
  currentStreak: number;
  maxStreak: number;
  contestRating: number | null;
  attendedContestsCount: number;
  topPercentage: number | null;
  activityDays: ActivityDay[];
  recentSubmissions: Array<{
    title: string;
    titleSlug: string;
    timestamp: string;
    lang: string;
    url: string;
  }>;
  syncStatus: SyncStatus;
  lastSyncedAt: string;
  statusNote?: string;
}

export interface HackerRankBadge {
  name: string;
  stars: number;
  solved: number;
  totalChallenges: number;
  currentPoints?: number;
}

export interface HackerRankCategoryCount {
  category: string;
  solved: number;
  badgeSolved: number;
  points?: number;
}

export interface HackerRankPlatformData {
  platform: 'hackerrank';
  username: string;
  profileUrl: string;
  totalSolved: number;
  badgeSolvedTotal: number;
  uniqueChallengesFetched: number;
  problemSolvingPoints: number;
  categoryBreakdown: HackerRankCategoryCount[];
  methodologyNote: string;
  totalStars: number;
  badges: HackerRankBadge[];
  recentChallenges: Array<{
    name: string;
    slug: string;
    url: string;
    createdAt: string;
    category: string;
  }>;
  totalSubmissions: number;
  activeDays: number;
  currentStreak: number;
  maxStreak: number;
  activityDays: ActivityDay[];
  syncStatus: SyncStatus;
  lastSyncedAt: string;
  statusNote?: string;
}

export interface CodeChefPlatformData {
  platform: 'codechef';
  username: string;
  profileUrl: string;
  totalSolved: number;
  rating: number | null;
  maxRating: number | null;
  stars: string | null;
  division: string | null;
  globalRank: number | null;
  countryRank: number | null;
  contestsParticipated: number;
  totalSubmissions: number;
  activeDays: number;
  currentStreak: number;
  maxStreak: number;
  activityDays: ActivityDay[];
  syncStatus: SyncStatus;
  lastSyncedAt: string;
  statusNote?: string;
}

export interface CodeforcesPlatformData {
  platform: 'codeforces';
  handle: string;
  profileUrl: string;
  totalSolved: number;
  rating: number;
  maxRating: number;
  rank: string;
  maxRank: string;
  contestsCount: number;
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  activeDays: number;
  currentStreak: number;
  maxStreak: number;
  topTags: Array<{ tag: string; count: number }>;
  recentSolved: Array<{
    id: string;
    name: string;
    rating: number | null;
    tags: string[];
    submittedAt: string;
    url: string;
  }>;
  activityDays: ActivityDay[];
  syncStatus: SyncStatus;
  lastSyncedAt: string;
  statusNote?: string;
}

export interface LchubProblemEntry {
  number: string;
  title: string;
  url: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  solutionUrl: string;
}

export interface LchubRepoData {
  platform: 'lchub';
  owner: string;
  repo: string;
  repoUrl: string;
  totalArchived: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  topicBreakdown: Array<{
    topic: string;
    count: number;
    problems: LchubProblemEntry[];
  }>;
  recentCommits: Array<{
    sha: string;
    message: string;
    date: string;
    url: string;
  }>;
  syncStatus: SyncStatus;
  lastSyncedAt: string;
  statusNote?: string;
}

export interface GitHubPlatformData {
  platform: 'github';
  username: string;
  profileUrl: string;
  totalContributions: number;
  publicRepos: number;
  followers: number;
  following: number;
  totalStars: number;
  totalForks: number;
  activeDays: number;
  currentStreak: number;
  maxStreak: number;
  topLanguages: Array<{ language: string; count: number; percentage: number }>;
  topRepos: Array<{
    name: string;
    description: string;
    language: string;
    stars: number;
    forks: number;
    updatedAt: string;
    url: string;
  }>;
  recentCommits: Array<{
    id: string;
    repo: string;
    message: string;
    date: string;
    url: string;
  }>;
  activityDays: ActivityDay[];
  syncStatus: SyncStatus;
  lastSyncedAt: string;
  statusNote?: string;
}

export interface AggregatedCodingStatsResponse {
  combinedSolved: number;
  combinedFormula: string;
  combinedBreakdown: {
    leetcode: number;
    hackerrank: number;
    codechef: number;
    codeforces: number;
  };
  combinedDifficulty: {
    easy: number;
    medium: number;
    hard: number;
    unclassifiedTrackSolves: number;
  };
  combinedActiveDays: number;
  combinedCurrentStreak: number;
  combinedMaxStreak: number;
  unifiedActivityDays: ActivityDay[];
  platforms: {
    leetcode: LeetCodePlatformData;
    hackerrank: HackerRankPlatformData;
    codechef: CodeChefPlatformData;
    codeforces: CodeforcesPlatformData;
    github: GitHubPlatformData;
    lchub: LchubRepoData;
  };
  synchronization: {
    lastSyncedAt: string;
    cacheExpiresAt: string;
    cacheTtlSeconds: number;
    servedFromCache: boolean;
    platformStatuses: Record<
      'leetcode' | 'hackerrank' | 'codechef' | 'codeforces' | 'github' | 'lchub',
      { status: SyncStatus; lastSyncedAt: string; note?: string }
    >;
  };
}

export const CACHE_TTL_SECONDS = 30 * 60; // 30 minutes
export const PLATFORM_FALLBACK_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days fallback retention
const BUNDLE_CACHE_KEY = 'coding_stats:bundle:v4';
const PLATFORM_KEY_PREFIX = 'coding_stats:platform:v4:';

const ACCOUNTS = {
  leetcode: 'abhradeep06',
  hackerrank: '25BAI70056',
  codechef: 'cuchd_cc_589',
  codeforces: 'Abhradeep_06',
  github: 'palabhradeep635-star',
  lchubRepo: 'lchub',
} as const;

function toLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

function build365DaysFromDateCounts(dateCounts: Map<string, number>): {
  activityDays: ActivityDay[];
  activeDays: number;
  currentStreak: number;
  maxStreak: number;
  totalCount: number;
} {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const activityDays: ActivityDay[] = [];
  let activeDays = 0;
  let maxStreak = 0;
  let runningStreak = 0;
  let totalCount = 0;

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const dateStr = d.toISOString().split('T')[0];
    const count = dateCounts.get(dateStr) || 0;
    totalCount += count;

    if (count > 0) {
      activeDays++;
      runningStreak++;
      if (runningStreak > maxStreak) maxStreak = runningStreak;
    } else {
      runningStreak = 0;
    }

    activityDays.push({
      date: dateStr,
      count,
      level: toLevel(count),
    });
  }

  let currentStreak = 0;
  for (let i = activityDays.length - 1; i >= 0; i--) {
    if (activityDays[i].count > 0) {
      currentStreak++;
    } else if (i === activityDays.length - 1) {
      continue;
    } else {
      break;
    }
  }

  return { activityDays, activeDays, currentStreak, maxStreak, totalCount };
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 8500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchLeetCodePlatform(): Promise<LeetCodePlatformData> {
  const username = ACCOUNTS.leetcode;
  const profileUrl = `https://leetcode.com/u/${username}/`;
  const nowIso = new Date().toISOString();

  const query = `
    query getUserProfile($username: String!) {
      allQuestionsCount {
        difficulty
        count
      }
      matchedUser(username: $username) {
        username
        profile {
          ranking
          reputation
        }
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
          totalSubmissionNum {
            difficulty
            count
            submissions
          }
        }
        submissionCalendar
      }
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        topPercentage
      }
      recentAcSubmissionList(username: $username, limit: 15) {
        title
        titleSlug
        timestamp
        lang
      }
    }
  `;

  const res = await fetchWithTimeout('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (compatible; AbhradeepPortfolioWorker/2.0)',
      Referer: 'https://leetcode.com',
    },
    body: JSON.stringify({ query, variables: { username } }),
  });

  if (!res.ok) {
    throw new Error(`LeetCode GraphQL HTTP ${res.status}`);
  }

  const json: any = await res.json();
  const matchedUser = json?.data?.matchedUser;
  if (!matchedUser) {
    throw new Error('LeetCode matchedUser not found');
  }

  const acList: Array<{ difficulty: string; count: number; submissions: number }> =
    matchedUser.submitStatsGlobal?.acSubmissionNum || [];
  const totalSubList: Array<{ difficulty: string; count: number; submissions: number }> =
    matchedUser.submitStatsGlobal?.totalSubmissionNum || [];
  const allQuestions: Array<{ difficulty: string; count: number }> =
    json?.data?.allQuestionsCount || [];

  const getAc = (diff: string) => acList.find((x) => x.difficulty === diff)?.count || 0;
  const getQTotal = (diff: string) => allQuestions.find((x) => x.difficulty === diff)?.count || 0;

  const totalSolved = getAc('All');
  const easySolved = getAc('Easy');
  const mediumSolved = getAc('Medium');
  const hardSolved = getAc('Hard');

  const allAcSubmissions = acList.find((x) => x.difficulty === 'All')?.submissions || 0;
  const allTotalSubmissions = totalSubList.find((x) => x.difficulty === 'All')?.submissions || 0;
  const acceptanceRate =
    allTotalSubmissions > 0
      ? Math.round((allAcSubmissions / allTotalSubmissions) * 1000) / 10
      : null;

  const calendarRaw = matchedUser.submissionCalendar || '{}';
  let calendarObj: Record<string, number> = {};
  try {
    calendarObj = JSON.parse(calendarRaw);
  } catch {
    calendarObj = {};
  }

  const dateCounts = new Map<string, number>();
  for (const [tsStr, count] of Object.entries(calendarObj)) {
    const ts = Number(tsStr) * 1000;
    if (!Number.isNaN(ts)) {
      const dateStr = new Date(ts).toISOString().split('T')[0];
      dateCounts.set(dateStr, (dateCounts.get(dateStr) || 0) + Number(count));
    }
  }

  const { activityDays, activeDays, currentStreak, maxStreak } =
    build365DaysFromDateCounts(dateCounts);

  const recentSubmissions = (json?.data?.recentAcSubmissionList || []).map((item: any) => ({
    title: item.title,
    titleSlug: item.titleSlug,
    timestamp: new Date(Number(item.timestamp) * 1000).toISOString(),
    lang: item.lang || 'cpp',
    url: `https://leetcode.com/problems/${item.titleSlug}/`,
  }));

  const contest = json?.data?.userContestRanking;

  return {
    platform: 'leetcode',
    username,
    profileUrl,
    totalSolved,
    easySolved,
    mediumSolved,
    hardSolved,
    totalEasy: getQTotal('Easy') || 870,
    totalMedium: getQTotal('Medium') || 1820,
    totalHard: getQTotal('Hard') || 820,
    totalQuestions: getQTotal('All') || 3510,
    ranking: matchedUser.profile?.ranking || null,
    reputation: matchedUser.profile?.reputation || 0,
    acceptanceRate,
    totalSubmissions: allTotalSubmissions,
    activeDays,
    currentStreak,
    maxStreak,
    contestRating: contest?.rating ? Math.round(contest.rating) : null,
    attendedContestsCount: contest?.attendedContestsCount || 0,
    topPercentage: contest?.topPercentage || null,
    activityDays,
    recentSubmissions,
    syncStatus: 'live',
    lastSyncedAt: nowIso,
  };
}

export async function fetchHackerRankPlatform(): Promise<HackerRankPlatformData> {
  const username = ACCOUNTS.hackerrank;
  const profileUrl = `https://www.hackerrank.com/profile/${username}`;
  const nowIso = new Date().toISOString();
  const headers = {
    'User-Agent': 'Mozilla/5.0 (compatible; AbhradeepPortfolioWorker/2.0)',
    Accept: 'application/json',
  };

  const [badgesRes, historyRes, scoresRes] = await Promise.all([
    fetchWithTimeout(`https://www.hackerrank.com/rest/hackers/${username}/badges`, { headers }),
    fetchWithTimeout(
      `https://www.hackerrank.com/rest/hackers/${username}/submission_histories`,
      { headers }
    ),
    fetchWithTimeout(`https://www.hackerrank.com/rest/hackers/${username}/scores_elo`, {
      headers,
    }),
  ]);

  if (!badgesRes.ok) {
    throw new Error(`HackerRank badges HTTP ${badgesRes.status}`);
  }

  const badgesJson: any = await badgesRes.json();
  const models: any[] = badgesJson?.models || [];
  let problemSolvingPoints = 0;

  const badges: HackerRankBadge[] = models
    .filter((b) => (b.solved || 0) > 0 || (b.stars || 0) > 0)
    .map((b) => {
      const pts = Number(b.current_points || 0);
      if (
        (b.badge_type || '').toLowerCase() === 'algorithms' ||
        (b.badge_name || '').toLowerCase().includes('problem solving')
      ) {
        problemSolvingPoints = pts;
      }
      return {
        name: b.badge_name || b.badge_short_name || 'Domain',
        stars: Number(b.stars || 0),
        solved: Number(b.solved || 0),
        totalChallenges: Number(b.total_challenges || 0),
        currentPoints: pts,
      };
    });

  if (scoresRes.ok) {
    try {
      const scoresJson: any[] = await scoresRes.json();
      if (Array.isArray(scoresJson)) {
        const algTrack = scoresJson.find(
          (t) =>
            (t.slug || '').toLowerCase() === 'algorithms' ||
            (t.name || '').toLowerCase() === 'algorithms'
        );
        const practiceScore = Number(algTrack?.practice?.score || 0);
        if (practiceScore > 0) {
          problemSolvingPoints = practiceScore;
        }
      }
    } catch {
      // ignore scores_elo parse failure
    }
  }

  const badgeSolvedTotal = badges.reduce((acc, b) => acc + b.solved, 0);
  const totalStars = badges.reduce((acc, b) => acc + b.stars, 0);

  const classifyChallengeCategory = (slug: string, name: string): string => {
    const s = slug.toLowerCase();
    const n = name.toLowerCase();
    if (s.startsWith('30-') || n.startsWith('day ')) {
      return '30 Days of Code';
    }
    if (
      s.endsWith('-in-c') ||
      s === 'bitwise-operators-in-c' ||
      s === 'recursion-in-c' ||
      s === '1d-arrays-in-c' ||
      s === 'frequency-of-digits-1' ||
      s === 'printing-pattern-2'
    ) {
      return 'C';
    }
    if (s.startsWith('java-')) {
      return 'Java';
    }
    return 'Problem Solving & Algorithms';
  };

  // HackerRank's cursor pagination caps page size at 20 items per request even when limit=100 is passed.
  // Paginate with limit=20 up to 15 pages until last_page === true to collect every unique solved challenge.
  const uniqueChallenges = new Map<
    string,
    { name: string; slug: string; url: string; createdAt: string; category: string }
  >();
  let cursor = '';
  for (let page = 0; page < 15; page++) {
    const url = `https://www.hackerrank.com/rest/hackers/${username}/recent_challenges?limit=20${
      cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''
    }`;
    try {
      const chRes = await fetchWithTimeout(url, { headers }, 5000);
      if (!chRes.ok) break;
      const chJson: any = await chRes.json();
      const chModels: any[] = chJson?.models || [];
      if (chModels.length === 0) break;
      for (const ch of chModels) {
        const slug = ch.ch_slug || ch.name;
        if (slug && !uniqueChallenges.has(slug)) {
          const chName = ch.name || slug;
          uniqueChallenges.set(slug, {
            name: chName,
            slug,
            url: ch.url ? `https://www.hackerrank.com${ch.url}` : profileUrl,
            createdAt: ch.created_at || nowIso,
            category: classifyChallengeCategory(slug, chName),
          });
        }
      }
      if (chJson.last_page === true || !chJson.cursor || chJson.cursor === cursor) break;
      cursor = chJson.cursor;
    } catch {
      break;
    }
  }

  const categoryCounts = new Map<string, number>();
  for (const ch of uniqueChallenges.values()) {
    categoryCounts.set(ch.category, (categoryCounts.get(ch.category) || 0) + 1);
  }

  const findBadge = (keyword: string) =>
    badges.find((b) => b.name.toLowerCase().includes(keyword.toLowerCase()));

  const categoryBreakdown: HackerRankCategoryCount[] = [
    {
      category: '30 Days of Code',
      solved:
        categoryCounts.get('30 Days of Code') ||
        findBadge('30 days')?.solved ||
        0,
      badgeSolved: findBadge('30 days')?.solved || 0,
      points: findBadge('30 days')?.currentPoints,
    },
    {
      category: 'Problem Solving & Algorithms',
      solved:
        categoryCounts.get('Problem Solving & Algorithms') ||
        findBadge('problem solving')?.solved ||
        0,
      badgeSolved: findBadge('problem solving')?.solved || 0,
      points: problemSolvingPoints || findBadge('problem solving')?.currentPoints,
    },
    {
      category: 'C',
      solved: categoryCounts.get('C') || findBadge('c')?.solved || 0,
      badgeSolved: findBadge('c')?.solved || 0,
      points: findBadge('c')?.currentPoints,
    },
    {
      category: 'Java',
      solved: categoryCounts.get('Java') || findBadge('java')?.solved || 0,
      badgeSolved: findBadge('java')?.solved || 0,
      points: findBadge('java')?.currentPoints,
    },
  ].filter((c) => c.solved > 0 || c.badgeSolved > 0);

  const dateCounts = new Map<string, number>();
  if (historyRes.ok) {
    try {
      const histJson: Record<string, number | string> = await historyRes.json();
      for (const [dateStr, rawCount] of Object.entries(histJson || {})) {
        const count = Number(rawCount) || 0;
        if (count > 0) {
          dateCounts.set(dateStr, count);
        }
      }
    } catch {
      // ignore malformed history
    }
  }

  const { activityDays, activeDays, currentStreak, maxStreak, totalCount } =
    build365DaysFromDateCounts(dateCounts);

  const uniqueChallengesFetched = uniqueChallenges.size;
  const totalSolved = Math.max(uniqueChallengesFetched, badgeSolvedTotal);
  const roundedPts = Math.round(problemSolvingPoints);

  const methodologyNote = `Full cursor pagination across /recent_challenges returns ${totalSolved} unique solved challenges (${categoryBreakdown
    .map((c) => `${c.category}: ${c.solved}`)
    .join(', ')}). /badges indexes ${badgeSolvedTotal} domain-scored solves (excluding tutorial/warmup tracks like Solve Me First & CTCI Fibonacci), while /scores_elo & Problem Solving badge report ${problemSolvingPoints.toFixed(
    2
  )} points (~${roundedPts} pts) and ${totalCount} total submission events.`;

  return {
    platform: 'hackerrank',
    username,
    profileUrl,
    totalSolved,
    badgeSolvedTotal,
    uniqueChallengesFetched,
    problemSolvingPoints,
    categoryBreakdown,
    methodologyNote,
    totalStars,
    badges,
    recentChallenges: Array.from(uniqueChallenges.values()).slice(0, 12),
    totalSubmissions: totalCount,
    activeDays,
    currentStreak,
    maxStreak,
    activityDays,
    syncStatus: 'live',
    lastSyncedAt: nowIso,
    statusNote: `Verified via paginated /recent_challenges (${totalSolved} unique solves · ${problemSolvingPoints.toFixed(
      2
    )} Problem Solving pts)`,
  };
}

export async function fetchCodeChefPlatform(): Promise<CodeChefPlatformData> {
  const username = ACCOUNTS.codechef;
  const profileUrl = `https://www.codechef.com/users/${username}`;
  const nowIso = new Date().toISOString();

  const res = await fetchWithTimeout(profileUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; AbhradeepPortfolioWorker/2.0)',
      Accept: 'text/html,application/xhtml+xml',
    },
  });

  if (!res.ok) {
    throw new Error(`CodeChef profile HTTP ${res.status}`);
  }

  const html = await res.text();
  const solvedMatch = html.match(/Total Problems Solved:\s*(\d+)/i);
  if (!solvedMatch) {
    throw new Error('CodeChef Total Problems Solved marker not found in profile HTML');
  }
  const totalSolved = parseInt(solvedMatch[1], 10);

  const ratingMatch = html.match(/class=["']rating-number["'][^>]*>\s*(\d+)/i);
  const parsedRating = ratingMatch ? parseInt(ratingMatch[1], 10) : null;
  const rating = parsedRating && parsedRating > 0 ? parsedRating : null;

  const maxRatingMatch = html.match(/Highest Rating\s*(\d+)/i);
  const parsedMaxRating = maxRatingMatch ? parseInt(maxRatingMatch[1], 10) : null;
  const maxRating = parsedMaxRating && parsedMaxRating > 0 ? parsedMaxRating : null;

  const starsMatch = html.match(/class=["']rating-star["'][^>]*>([\s\S]*?)<\/div>/i);
  const starsCount = starsMatch ? (starsMatch[1].match(/&#9733;|★/g) || []).length : 0;
  const stars = starsCount > 0 ? `${starsCount}★` : null;

  const divMatch = html.match(/\(Div\s*\d+\)/i);
  const division = divMatch ? divMatch[0].replace(/[()]/g, '') : null;

  const dailyStatsMatch = html.match(/var\s+userDailySubmissionsStats\s*=\s*(\[[\s\S]*?\]);/);
  const dateCounts = new Map<string, number>();
  if (dailyStatsMatch) {
    try {
      const dailyArr: Array<{ date: string; value: number }> = JSON.parse(dailyStatsMatch[1]);
      for (const entry of dailyArr) {
        if (entry.date && Number(entry.value) > 0) {
          dateCounts.set(entry.date, Number(entry.value));
        }
      }
    } catch {
      // ignore parse failure
    }
  }

  const { activityDays, activeDays, currentStreak, maxStreak, totalCount } =
    build365DaysFromDateCounts(dateCounts);

  return {
    platform: 'codechef',
    username,
    profileUrl,
    totalSolved,
    rating,
    maxRating,
    stars,
    division,
    globalRank: null,
    countryRank: null,
    contestsParticipated: 0,
    totalSubmissions: totalCount || totalSolved,
    activeDays,
    currentStreak,
    maxStreak,
    activityDays,
    syncStatus: 'live',
    lastSyncedAt: nowIso,
    statusNote: 'Verified from public CodeChef profile & submission calendar',
  };
}

export async function fetchCodeforcesPlatform(): Promise<CodeforcesPlatformData> {
  const handle = ACCOUNTS.codeforces;
  const profileUrl = `https://codeforces.com/profile/${handle}`;
  const nowIso = new Date().toISOString();

  const [infoRes, statusRes, ratingRes] = await Promise.all([
    fetchWithTimeout(`https://codeforces.com/api/user.info?handles=${handle}`),
    fetchWithTimeout(`https://codeforces.com/api/user.status?handle=${handle}&from=1&count=500`),
    fetchWithTimeout(`https://codeforces.com/api/user.rating?handle=${handle}`),
  ]);

  if (!infoRes.ok || !statusRes.ok) {
    throw new Error(`Codeforces API HTTP ${infoRes.status}/${statusRes.status}`);
  }

  const infoJson: any = await infoRes.json();
  const statusJson: any = await statusRes.json();
  const ratingJson: any = ratingRes.ok ? await ratingRes.json() : { result: [] };

  if (infoJson.status !== 'OK' || statusJson.status !== 'OK') {
    throw new Error('Codeforces API returned non-OK status');
  }

  const user = infoJson.result?.[0] || {};
  const submissions: any[] = statusJson.result || [];
  const contests: any[] = ratingJson.result || [];

  const solvedSet = new Set<string>();
  const tagsCount = new Map<string, number>();
  const dateCounts = new Map<string, number>();
  const recentSolved: CodeforcesPlatformData['recentSolved'] = [];
  let acceptedSubmissions = 0;

  for (const sub of submissions) {
    const ts = Number(sub.creationTimeSeconds || 0) * 1000;
    if (ts > 0) {
      const dateStr = new Date(ts).toISOString().split('T')[0];
      dateCounts.set(dateStr, (dateCounts.get(dateStr) || 0) + 1);
    }

    if (sub.verdict === 'OK' && sub.problem) {
      acceptedSubmissions++;
      const problemKey = `${sub.problem.contestId || 'P'}-${sub.problem.index || sub.problem.name}`;
      if (!solvedSet.has(problemKey)) {
        solvedSet.add(problemKey);
        const pTags: string[] = sub.problem.tags || [];
        for (const t of pTags) {
          tagsCount.set(t, (tagsCount.get(t) || 0) + 1);
        }
        if (recentSolved.length < 12) {
          recentSolved.push({
            id: `${sub.problem.contestId || ''}${sub.problem.index || ''}`,
            name: sub.problem.name,
            rating: sub.problem.rating || null,
            tags: pTags,
            submittedAt: ts > 0 ? new Date(ts).toISOString() : nowIso,
            url: sub.problem.contestId
              ? `https://codeforces.com/problemset/problem/${sub.problem.contestId}/${sub.problem.index}`
              : profileUrl,
          });
        }
      }
    }
  }

  const { activityDays, activeDays, currentStreak, maxStreak } =
    build365DaysFromDateCounts(dateCounts);

  const topTags = Array.from(tagsCount.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const acceptanceRate =
    submissions.length > 0
      ? Math.round((acceptedSubmissions / submissions.length) * 1000) / 10
      : 0;

  return {
    platform: 'codeforces',
    handle: user.handle || handle,
    profileUrl,
    totalSolved: solvedSet.size,
    rating: user.rating || 0,
    maxRating: user.maxRating || 0,
    rank: user.rank || 'unrated',
    maxRank: user.maxRank || 'unrated',
    contestsCount: contests.length,
    totalSubmissions: submissions.length,
    acceptedSubmissions,
    acceptanceRate,
    activeDays,
    currentStreak,
    maxStreak,
    topTags,
    recentSolved,
    activityDays,
    syncStatus: 'live',
    lastSyncedAt: nowIso,
  };
}

export async function fetchLchubRepository(githubToken?: string): Promise<LchubRepoData> {
  const owner = ACCOUNTS.github;
  const repo = ACCOUNTS.lchubRepo;
  const repoUrl = `https://github.com/${owner}/${repo}`;
  const nowIso = new Date().toISOString();

  const ghHeaders: Record<string, string> = {
    'User-Agent': 'AbhradeepPortfolioWorker/2.0',
    Accept: 'application/vnd.github.v3+json',
  };
  if (githubToken) {
    ghHeaders.Authorization = `Bearer ${githubToken}`;
  }

  const [readmeRes, commitsRes] = await Promise.all([
    fetchWithTimeout(`https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`),
    fetchWithTimeout(
      `https://api.github.com/repos/${owner}/${repo}/commits?per_page=10`,
      { headers: ghHeaders }
    ),
  ]);

  if (!readmeRes.ok) {
    throw new Error(`lchub README HTTP ${readmeRes.status}`);
  }

  const md = await readmeRes.text();
  const lines = md.split('\n');
  let currentTopic = 'General';
  const topicsMap = new Map<string, LchubProblemEntry[]>();
  const uniqueProblems = new Set<string>();
  let easyCount = 0;
  let mediumCount = 0;
  let hardCount = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const topicMatch = line.match(/^#{2,3}\s+(.+)$/);
    if (topicMatch) {
      const candidate = topicMatch[1].trim();
      if (candidate.toLowerCase() !== 'leetcode topics') {
        currentTopic = candidate;
      }
      continue;
    }

    if (!line.startsWith('|') || line.includes('Problem Name') || line.includes('---')) {
      continue;
    }

    const rowMatch = line.match(
      /^\|\s*\[(\d+)\s*-\s*([^\]]+)\]\(([^)]+)\)\s*\|\s*([^|]+)\|/
    );
    if (rowMatch) {
      const rawNumber = rowMatch[1].trim();
      const number = String(parseInt(rawNumber, 10) || rawNumber);
      const rawSlug = rowMatch[2].trim();
      const title = rawSlug
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      const folderUrl = rowMatch[3].trim();
      const rawDiff = rowMatch[4].trim();

      let difficulty: 'Easy' | 'Medium' | 'Hard' = 'Medium';
      if (/easy/i.test(rawDiff)) difficulty = 'Easy';
      else if (/hard/i.test(rawDiff)) difficulty = 'Hard';

      const entry: LchubProblemEntry = {
        number,
        title,
        url: `https://leetcode.com/problems/${rawSlug}/`,
        difficulty,
        topic: currentTopic,
        solutionUrl: folderUrl.startsWith('http')
          ? folderUrl
          : `https://github.com/${owner}/${repo}/tree/main/${folderUrl}`,
      };

      const list = topicsMap.get(currentTopic) || [];
      list.push(entry);
      topicsMap.set(currentTopic, list);

      if (!uniqueProblems.has(rawNumber)) {
        uniqueProblems.add(rawNumber);
        if (difficulty === 'Easy') easyCount++;
        else if (difficulty === 'Hard') hardCount++;
        else mediumCount++;
      }
    }
  }

  const topicBreakdown = Array.from(topicsMap.entries())
    .map(([topic, problems]) => ({
      topic,
      count: problems.length,
      problems,
    }))
    .sort((a, b) => b.count - a.count);

  const recentCommits: LchubRepoData['recentCommits'] = [];
  if (commitsRes.ok) {
    try {
      const commitsJson: any[] = await commitsRes.json();
      for (const c of commitsJson.slice(0, 8)) {
        recentCommits.push({
          sha: (c.sha || '').slice(0, 7),
          message: (c.commit?.message || '').split('\n')[0],
          date: c.commit?.author?.date || nowIso,
          url: c.html_url || repoUrl,
        });
      }
    } catch {
      // ignore commit parse errors
    }
  }

  return {
    platform: 'lchub',
    owner,
    repo,
    repoUrl,
    totalArchived: uniqueProblems.size,
    easyCount,
    mediumCount,
    hardCount,
    topicBreakdown,
    recentCommits,
    syncStatus: 'live',
    lastSyncedAt: nowIso,
    statusNote: 'Auto-synced via LCHub GitHub actions & README index (excluded from combined platform total to prevent double-counting)',
  };
}

export async function fetchGitHubPlatform(githubToken?: string): Promise<GitHubPlatformData> {
  const username = ACCOUNTS.github;
  const profileUrl = `https://github.com/${username}`;
  const nowIso = new Date().toISOString();

  const ghHeaders: Record<string, string> = {
    'User-Agent': 'AbhradeepPortfolioWorker/2.0',
    Accept: 'application/vnd.github.v3+json',
  };
  if (githubToken) {
    ghHeaders.Authorization = `Bearer ${githubToken}`;
  }

  const [contribRes, profileRes, reposRes, eventsRes] = await Promise.all([
    fetchWithTimeout(`https://github.com/users/${username}/contributions`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AbhradeepPortfolioWorker/2.0)',
        Accept: 'text/html',
      },
    }),
    fetchWithTimeout(`https://api.github.com/users/${username}`, { headers: ghHeaders }),
    fetchWithTimeout(
      `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`,
      { headers: ghHeaders }
    ),
    fetchWithTimeout(
      `https://api.github.com/users/${username}/events/public?per_page=40`,
      { headers: ghHeaders }
    ),
  ]);

  if (!contribRes.ok) {
    throw new Error(`GitHub contributions calendar HTTP ${contribRes.status}`);
  }

  const html = await contribRes.text();
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  let totalContributions = totalMatch ? parseInt(totalMatch[1].replace(/,/g, ''), 10) : 0;

  const tooltipMap = new Map<string, number>();
  const tooltipRegex = /for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let tMatch;
  while ((tMatch = tooltipRegex.exec(html)) !== null) {
    const id = tMatch[1];
    const text = tMatch[2].trim();
    const cMatch = text.match(/^(\d+)\s+contribution/);
    tooltipMap.set(id, cMatch ? parseInt(cMatch[1], 10) : 0);
  }

  const dateCounts = new Map<string, number>();
  const cellRegex = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
  let cellMatch;
  while ((cellMatch = cellRegex.exec(html)) !== null) {
    const fullTag = cellMatch[0];
    const date = cellMatch[1];
    const idMatch = fullTag.match(/id="([^"]+)"/);
    const levelMatch = fullTag.match(/data-level="(\d+)"/);
    const level = levelMatch ? parseInt(levelMatch[1], 10) : 0;
    const count =
      idMatch && tooltipMap.has(idMatch[1])
        ? tooltipMap.get(idMatch[1])!
        : level > 0
        ? level
        : 0;
    if (count > 0) {
      dateCounts.set(date, count);
    }
  }

  const { activityDays, activeDays, currentStreak, maxStreak, totalCount } =
    build365DaysFromDateCounts(dateCounts);
  if (!totalContributions) {
    totalContributions = totalCount;
  }

  let publicRepos = 9;
  let followers = 0;
  let following = 0;
  if (profileRes.ok) {
    try {
      const pJson: any = await profileRes.json();
      publicRepos = Number(pJson.public_repos ?? publicRepos);
      followers = Number(pJson.followers ?? 0);
      following = Number(pJson.following ?? 0);
    } catch {
      // ignore
    }
  }

  let totalStars = 0;
  let totalForks = 0;
  const langMap = new Map<string, number>();
  const topRepos: GitHubPlatformData['topRepos'] = [];

  if (reposRes.ok) {
    try {
      const reposJson: any[] = await reposRes.json();
      if (Array.isArray(reposJson)) {
        const ownRepos = reposJson.filter((r) => !r.fork);
        publicRepos = Math.max(publicRepos, ownRepos.length);
        for (const r of ownRepos) {
          totalStars += Number(r.stargazers_count || 0);
          totalForks += Number(r.forks_count || 0);
          if (r.language) {
            langMap.set(r.language, (langMap.get(r.language) || 0) + 1);
          }
        }
        const sortedRepos = [...ownRepos].sort(
          (a, b) =>
            (b.stargazers_count || 0) - (a.stargazers_count || 0) ||
            new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime()
        );
        for (const r of sortedRepos.slice(0, 6)) {
          topRepos.push({
            name: r.name,
            description: r.description || 'Active repository in Abhradeep’s engineering stack.',
            language: r.language || 'Code',
            stars: Number(r.stargazers_count || 0),
            forks: Number(r.forks_count || 0),
            updatedAt: r.updated_at || nowIso,
            url: r.html_url || `${profileUrl}/${r.name}`,
          });
        }
      }
    } catch {
      // ignore
    }
  }

  const totalLangRepos = Array.from(langMap.values()).reduce((a, b) => a + b, 0) || 1;
  const topLanguages = Array.from(langMap.entries())
    .map(([language, count]) => ({
      language,
      count,
      percentage: Math.round((count / totalLangRepos) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const recentCommits: GitHubPlatformData['recentCommits'] = [];
  if (eventsRes.ok) {
    try {
      const eventsJson: any[] = await eventsRes.json();
      if (Array.isArray(eventsJson)) {
        for (const ev of eventsJson) {
          if (ev.type === 'PushEvent' && ev.payload?.commits) {
            for (const c of ev.payload.commits) {
              if (recentCommits.length < 8) {
                recentCommits.push({
                  id: (c.sha || ev.id || '').slice(0, 7),
                  repo: (ev.repo?.name || '').replace(`${username}/`, ''),
                  message: (c.message || '').split('\n')[0],
                  date: ev.created_at || nowIso,
                  url: `https://github.com/${ev.repo?.name}/commit/${c.sha}`,
                });
              }
            }
          }
        }
      }
    } catch {
      // ignore
    }
  }

  return {
    platform: 'github',
    username,
    profileUrl,
    totalContributions,
    publicRepos,
    followers,
    following,
    totalStars,
    totalForks,
    activeDays,
    currentStreak,
    maxStreak,
    topLanguages,
    topRepos,
    recentCommits,
    activityDays,
    syncStatus: 'live',
    lastSyncedAt: nowIso,
  };
}

// Verified snapshots used ONLY if both live fetch AND KV cache miss occur for a platform
function getVerifiedSnapshots(nowIso: string) {
  const empty365 = build365DaysFromDateCounts(new Map()).activityDays;
  const leetcode: LeetCodePlatformData = {
    platform: 'leetcode',
    username: ACCOUNTS.leetcode,
    profileUrl: `https://leetcode.com/u/${ACCOUNTS.leetcode}/`,
    totalSolved: 170,
    easySolved: 109,
    mediumSolved: 54,
    hardSolved: 7,
    totalEasy: 870,
    totalMedium: 1820,
    totalHard: 820,
    totalQuestions: 3510,
    ranking: 851610,
    reputation: 0,
    acceptanceRate: 68.4,
    totalSubmissions: 312,
    activeDays: 42,
    currentStreak: 2,
    maxStreak: 11,
    contestRating: null,
    attendedContestsCount: 0,
    topPercentage: null,
    activityDays: empty365,
    recentSubmissions: [],
    syncStatus: 'verified_snapshot',
    lastSyncedAt: nowIso,
    statusNote: 'Last confirmed account snapshot (LeetCode API temporarily unreachable)',
  };

  const hackerrank: HackerRankPlatformData = {
    platform: 'hackerrank',
    username: ACCOUNTS.hackerrank,
    profileUrl: `https://www.hackerrank.com/profile/${ACCOUNTS.hackerrank}`,
    totalSolved: 55,
    badgeSolvedTotal: 53,
    uniqueChallengesFetched: 55,
    problemSolvingPoints: 86.65,
    categoryBreakdown: [
      { category: '30 Days of Code', solved: 30, badgeSolved: 30, points: 30 },
      { category: 'Problem Solving & Algorithms', solved: 11, badgeSolved: 9, points: 86.65 },
      { category: 'C', solved: 10, badgeSolved: 10, points: 115 },
      { category: 'Java', solved: 4, badgeSolved: 4, points: 28 },
    ],
    methodologyNote:
      'Full cursor pagination across /recent_challenges returns 55 unique solved challenges (30 Days of Code: 30, Problem Solving & Algorithms: 11, C: 10, Java: 4). /badges indexes 53 domain-scored solves, while /scores_elo reports 86.65 Problem Solving points (~87 pts) and 126 total submissions.',
    totalStars: 10,
    badges: [
      { name: '30 Days of Code', stars: 5, solved: 30, totalChallenges: 30, currentPoints: 30 },
      { name: 'C', stars: 3, solved: 10, totalChallenges: 15, currentPoints: 115 },
      { name: 'Problem Solving', stars: 1, solved: 9, totalChallenges: 100, currentPoints: 86.65 },
      { name: 'Java', stars: 1, solved: 4, totalChallenges: 64, currentPoints: 28 },
    ],
    recentChallenges: [],
    totalSubmissions: 126,
    activeDays: 31,
    currentStreak: 1,
    maxStreak: 9,
    activityDays: empty365,
    syncStatus: 'verified_snapshot',
    lastSyncedAt: nowIso,
    statusNote: 'Last confirmed account snapshot (HackerRank REST temporarily unreachable)',
  };

  const codechef: CodeChefPlatformData = {
    platform: 'codechef',
    username: ACCOUNTS.codechef,
    profileUrl: `https://www.codechef.com/users/${ACCOUNTS.codechef}`,
    totalSolved: 36,
    rating: null,
    maxRating: null,
    stars: null,
    division: null,
    globalRank: null,
    countryRank: null,
    contestsParticipated: 0,
    totalSubmissions: 48,
    activeDays: 23,
    currentStreak: 1,
    maxStreak: 6,
    activityDays: empty365,
    syncStatus: 'verified_snapshot',
    lastSyncedAt: nowIso,
    statusNote: 'Last confirmed CodeChef profile snapshot',
  };

  const codeforces: CodeforcesPlatformData = {
    platform: 'codeforces',
    handle: ACCOUNTS.codeforces,
    profileUrl: `https://codeforces.com/profile/${ACCOUNTS.codeforces}`,
    totalSolved: 8,
    rating: 0,
    maxRating: 0,
    rank: 'unrated',
    maxRank: 'unrated',
    contestsCount: 0,
    totalSubmissions: 11,
    acceptedSubmissions: 8,
    acceptanceRate: 72.7,
    activeDays: 4,
    currentStreak: 0,
    maxStreak: 3,
    topTags: [
      { tag: 'implementation', count: 5 },
      { tag: 'math', count: 4 },
      { tag: 'greedy', count: 3 },
    ],
    recentSolved: [],
    activityDays: empty365,
    syncStatus: 'verified_snapshot',
    lastSyncedAt: nowIso,
    statusNote: 'Last confirmed Codeforces profile snapshot',
  };

  const github: GitHubPlatformData = {
    platform: 'github',
    username: ACCOUNTS.github,
    profileUrl: `https://github.com/${ACCOUNTS.github}`,
    totalContributions: 394,
    publicRepos: 9,
    followers: 1,
    following: 1,
    totalStars: 2,
    totalForks: 0,
    activeDays: 72,
    currentStreak: 2,
    maxStreak: 14,
    topLanguages: [
      { language: 'C++', count: 4, percentage: 45 },
      { language: 'TypeScript', count: 3, percentage: 33 },
      { language: 'Python', count: 2, percentage: 22 },
    ],
    topRepos: [],
    recentCommits: [],
    activityDays: empty365,
    syncStatus: 'verified_snapshot',
    lastSyncedAt: nowIso,
    statusNote: 'Last confirmed GitHub profile snapshot',
  };

  const lchub: LchubRepoData = {
    platform: 'lchub',
    owner: ACCOUNTS.github,
    repo: ACCOUNTS.lchubRepo,
    repoUrl: `https://github.com/${ACCOUNTS.github}/${ACCOUNTS.lchubRepo}`,
    totalArchived: 170,
    easyCount: 109,
    mediumCount: 54,
    hardCount: 7,
    topicBreakdown: [],
    recentCommits: [],
    syncStatus: 'verified_snapshot',
    lastSyncedAt: nowIso,
    statusNote: 'Last confirmed LCHub repository snapshot',
  };

  return { leetcode, hackerrank, codechef, codeforces, github, lchub };
}

async function resolvePlatformWithCache<T extends { syncStatus: SyncStatus; lastSyncedAt: string; statusNote?: string }>(
  platformKey: string,
  settled: PromiseSettledResult<T>,
  kv: KVStoreAdapter,
  fallbackSnapshot: T
): Promise<T> {
  const kvKey = `${PLATFORM_KEY_PREFIX}${platformKey}`;
  if (settled.status === 'fulfilled') {
    const liveData = settled.value;
    try {
      await kv.put(kvKey, JSON.stringify(liveData), {
        expirationTtl: PLATFORM_FALLBACK_TTL_SECONDS,
      });
    } catch {
      // ignore KV write error
    }
    return liveData;
  }

  // On failure, check KV cache for last valid platform response
  try {
    const cachedRaw = await kv.get(kvKey);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as T;
      return {
        ...parsed,
        syncStatus: 'cached',
        statusNote: `Serving cached data from ${new Date(parsed.lastSyncedAt).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })} (live endpoint temporarily unavailable)`,
      };
    }
  } catch {
    // ignore KV read error
  }

  return fallbackSnapshot;
}

export async function getAggregatedCodingStats(options: {
  kv: KVStoreAdapter;
  githubToken?: string;
  forceRefresh?: boolean;
}): Promise<AggregatedCodingStatsResponse> {
  const { kv, githubToken, forceRefresh = false } = options;

  if (!forceRefresh) {
    try {
      const cachedBundle = await kv.get(BUNDLE_CACHE_KEY);
      if (cachedBundle) {
        const parsed: AggregatedCodingStatsResponse = JSON.parse(cachedBundle);
        const expiresAtMs = new Date(parsed.synchronization.cacheExpiresAt).getTime();
        if (Date.now() < expiresAtMs) {
          return {
            ...parsed,
            synchronization: {
              ...parsed.synchronization,
              servedFromCache: true,
            },
          };
        }
      }
    } catch {
      // proceed to fresh fetch
    }
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const snapshots = getVerifiedSnapshots(nowIso);

  // Fetch all 6 sources independently in parallel using Promise.allSettled
  const [
    leetcodeSettled,
    hackerrankSettled,
    codechefSettled,
    codeforcesSettled,
    githubSettled,
    lchubSettled,
  ] = await Promise.allSettled([
    fetchLeetCodePlatform(),
    fetchHackerRankPlatform(),
    fetchCodeChefPlatform(),
    fetchCodeforcesPlatform(),
    fetchGitHubPlatform(githubToken),
    fetchLchubRepository(githubToken),
  ]);

  const [leetcode, hackerrank, codechef, codeforces, github, lchub] = await Promise.all([
    resolvePlatformWithCache('leetcode', leetcodeSettled, kv, snapshots.leetcode),
    resolvePlatformWithCache('hackerrank', hackerrankSettled, kv, snapshots.hackerrank),
    resolvePlatformWithCache('codechef', codechefSettled, kv, snapshots.codechef),
    resolvePlatformWithCache('codeforces', codeforcesSettled, kv, snapshots.codeforces),
    resolvePlatformWithCache('github', githubSettled, kv, snapshots.github),
    resolvePlatformWithCache('lchub', lchubSettled, kv, snapshots.lchub),
  ]);

  // If lchub recent commits exist and GitHub events had none, enrich GitHub recentCommits
  if (github.recentCommits.length === 0 && lchub.recentCommits.length > 0) {
    github.recentCommits = lchub.recentCommits.map((c) => ({
      id: c.sha,
      repo: 'lchub',
      message: c.message,
      date: c.date,
      url: c.url,
    }));
  }

  // Strictly calculate combined platform solves from the 4 coding judge platforms ONLY.
  // Never double-count lchub (which mirrors LeetCode solutions) or GitHub contributions.
  const combinedBreakdown = {
    leetcode: leetcode.totalSolved,
    hackerrank: hackerrank.totalSolved,
    codechef: codechef.totalSolved,
    codeforces: codeforces.totalSolved,
  };
  const combinedSolved =
    combinedBreakdown.leetcode +
    combinedBreakdown.hackerrank +
    combinedBreakdown.codechef +
    combinedBreakdown.codeforces;

  // Merge 365-day coding activity across all platforms for the unified heatmap
  const unifiedDateCounts = new Map<string, number>();
  for (const list of [
    leetcode.activityDays,
    hackerrank.activityDays,
    codechef.activityDays,
    codeforces.activityDays,
    github.activityDays,
  ]) {
    for (const day of list) {
      if (day.count > 0) {
        unifiedDateCounts.set(day.date, (unifiedDateCounts.get(day.date) || 0) + day.count);
      }
    }
  }

  const unifiedStats = build365DaysFromDateCounts(unifiedDateCounts);
  const cacheExpiresAt = new Date(now.getTime() + CACHE_TTL_SECONDS * 1000).toISOString();

  const response: AggregatedCodingStatsResponse = {
    combinedSolved,
    combinedFormula: 'LeetCode + HackerRank + CodeChef + Codeforces (excludes lchub mirror & GitHub commits)',
    combinedBreakdown,
    combinedDifficulty: {
      easy: leetcode.easySolved,
      medium: leetcode.mediumSolved,
      hard: leetcode.hardSolved,
      unclassifiedTrackSolves:
        hackerrank.totalSolved + codechef.totalSolved + codeforces.totalSolved,
    },
    combinedActiveDays: unifiedStats.activeDays,
    combinedCurrentStreak: unifiedStats.currentStreak,
    combinedMaxStreak: unifiedStats.maxStreak,
    unifiedActivityDays: unifiedStats.activityDays,
    platforms: {
      leetcode,
      hackerrank,
      codechef,
      codeforces,
      github,
      lchub,
    },
    synchronization: {
      lastSyncedAt: nowIso,
      cacheExpiresAt,
      cacheTtlSeconds: CACHE_TTL_SECONDS,
      servedFromCache: false,
      platformStatuses: {
        leetcode: {
          status: leetcode.syncStatus,
          lastSyncedAt: leetcode.lastSyncedAt,
          note: leetcode.statusNote,
        },
        hackerrank: {
          status: hackerrank.syncStatus,
          lastSyncedAt: hackerrank.lastSyncedAt,
          note: hackerrank.statusNote,
        },
        codechef: {
          status: codechef.syncStatus,
          lastSyncedAt: codechef.lastSyncedAt,
          note: codechef.statusNote,
        },
        codeforces: {
          status: codeforces.syncStatus,
          lastSyncedAt: codeforces.lastSyncedAt,
          note: codeforces.statusNote,
        },
        github: {
          status: github.syncStatus,
          lastSyncedAt: github.lastSyncedAt,
          note: github.statusNote,
        },
        lchub: {
          status: lchub.syncStatus,
          lastSyncedAt: lchub.lastSyncedAt,
          note: lchub.statusNote,
        },
      },
    },
  };

  try {
    await kv.put(BUNDLE_CACHE_KEY, JSON.stringify(response), {
      expirationTtl: CACHE_TTL_SECONDS,
    });
  } catch {
    // ignore KV write error
  }

  return response;
}
