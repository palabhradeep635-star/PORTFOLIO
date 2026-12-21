import {
  getAggregatedCodingStats,
  KVStoreAdapter,
  CACHE_TTL_SECONDS,
} from './src/server/codingStatsAggregator';

export interface CloudflareWorkerEnv {
  CODING_STATS_KV?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  };
  GITHUB_TOKEN?: string;
  ASSETS?: {
    fetch(request: Request): Promise<Response>;
  };
}

export interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// In-isolate fallback KV map if CODING_STATS_KV binding is not yet attached in local wrangler dev
const isolateMemoryKV = new Map<string, { value: string; expiresAt: number }>();

function createWorkerKVAdapter(env: CloudflareWorkerEnv): KVStoreAdapter {
  if (env.CODING_STATS_KV) {
    return {
      get: (key: string) => env.CODING_STATS_KV!.get(key),
      put: (key: string, value: string, options?: { expirationTtl?: number }) =>
        env.CODING_STATS_KV!.put(key, value, options),
    };
  }
  return {
    async get(key: string) {
      const entry = isolateMemoryKV.get(key);
      if (!entry) return null;
      if (Date.now() > entry.expiresAt) {
        isolateMemoryKV.delete(key);
        return null;
      }
      return entry.value;
    },
    async put(key: string, value: string, options?: { expirationTtl?: number }) {
      const ttlSeconds = options?.expirationTtl ?? CACHE_TTL_SECONDS;
      isolateMemoryKV.set(key, {
        value,
        expiresAt: Date.now() + ttlSeconds * 1000,
      });
    },
  };
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const STATIC_ASSET_RE =
  /\.(?:js|mjs|cjs|ts|tsx|jsx|css|map|json|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|mp4|webm|pdf|txt|xml)$/i;

const WRAPPED_ROUTE_RE = /^\/wrapped\/2026(?:\/(?:index\.html)?)?$/i;

function isPrivatePath(pathname: string): boolean {
  return (
    pathname.startsWith('/server-dist/') ||
    pathname === '/server.cjs' ||
    pathname === '/server.cjs.map' ||
    pathname === '/.coding-stats-kv.json' ||
    /^\/\.env/i.test(pathname)
  );
}

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control':
        status >= 400
          ? 'no-store, max-age=0, must-revalidate'
          : `public, max-age=60, stale-while-revalidate=${CACHE_TTL_SECONDS}`,
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function plainTextNotFound(): Response {
  return new Response('Not Found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store, max-age=0, must-revalidate',
    },
  });
}

export default {
  async fetch(request: Request, env: CloudflareWorkerEnv, _ctx: ExecutionContext): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const pathname = url.pathname;

    if (isPrivatePath(pathname)) {
      return plainTextNotFound();
    }

    const kv = createWorkerKVAdapter(env);

    if (pathname === '/api/health') {
      return jsonResponse({
        status: 'ok',
        runtime: 'cloudflare-workers',
        kvBound: Boolean(env.CODING_STATS_KV),
        cacheTtlSeconds: CACHE_TTL_SECONDS,
        timestamp: new Date().toISOString(),
      }, 200, { 'Cache-Control': 'no-store, max-age=0, must-revalidate' });
    }

    if (pathname === '/api/coding-stats') {
      const forceRefresh = url.searchParams.get('refresh') === '1';
      try {
        const stats = await getAggregatedCodingStats({
          kv,
          githubToken: env.GITHUB_TOKEN,
          forceRefresh,
        });
        return jsonResponse(stats);
      } catch {
        return jsonResponse({ error: 'Failed to aggregate coding statistics' }, 500);
      }
    }

    if (pathname === '/api/dsa-progress') {
      const stats = await getAggregatedCodingStats({ kv, githubToken: env.GITHUB_TOKEN });
      const lc = stats.platforms.leetcode;
      const lchub = stats.platforms.lchub;
      return jsonResponse({
        username: lc.username,
        totalSolved: lc.totalSolved,
        easySolved: lc.easySolved,
        mediumSolved: lc.mediumSolved,
        hardSolved: lc.hardSolved,
        totalEasy: lc.totalEasy,
        totalMedium: lc.totalMedium,
        totalHard: lc.totalHard,
        totalQuestions: lc.totalQuestions,
        ranking: lc.ranking,
        acceptanceRate: lc.acceptanceRate,
        activeDays: lc.activeDays,
        currentStreak: lc.currentStreak,
        maxStreak: lc.maxStreak,
        activityDays: lc.activityDays,
        topicBreakdown: lchub.topicBreakdown,
        recentProblems: lc.recentSubmissions,
        recentCommits: lchub.recentCommits,
        lastUpdated: stats.synchronization.lastSyncedAt,
      });
    }

    if (pathname === '/api/codeforces-progress') {
      const stats = await getAggregatedCodingStats({ kv, githubToken: env.GITHUB_TOKEN });
      const cf = stats.platforms.codeforces;
      return jsonResponse({
        handle: cf.handle,
        rating: cf.rating,
        maxRating: cf.maxRating,
        rank: cf.rank,
        maxRank: cf.maxRank,
        totalSolved: cf.totalSolved,
        totalSubmissions: cf.totalSubmissions,
        acceptanceRate: cf.acceptanceRate,
        activeDays: cf.activeDays,
        currentStreak: cf.currentStreak,
        maxStreak: cf.maxStreak,
        topTags: cf.topTags,
        recentSolved: cf.recentSolved,
        activityDays: cf.activityDays,
        lastUpdated: stats.synchronization.lastSyncedAt,
      });
    }

    if (pathname === '/api/github-contributions') {
      const stats = await getAggregatedCodingStats({ kv, githubToken: env.GITHUB_TOKEN });
      const gh = stats.platforms.github;
      return jsonResponse({
        username: gh.username,
        totalContributions: gh.totalContributions,
        activeDays: gh.activeDays,
        currentStreak: gh.currentStreak,
        maxStreak: gh.maxStreak,
        days: gh.activityDays,
        profile: {
          publicRepos: gh.publicRepos,
          followers: gh.followers,
          following: gh.following,
          totalStars: gh.totalStars,
          totalForks: gh.totalForks,
        },
        topLanguages: gh.topLanguages,
        topRepos: gh.topRepos,
        recentCommits: gh.recentCommits,
        lastUpdated: stats.synchronization.lastSyncedAt,
      });
    }

    // Unknown API routes must return genuine 404 JSON rather than SPA HTML
    if (pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Endpoint not found' }, 404);
    }

    // Serve static assets when deployed with Cloudflare Workers Static Assets
    if (env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404) {
        const headers = new Headers(assetRes.headers);
        headers.set('X-Content-Type-Options', 'nosniff');
        if (pathname === '/' || pathname === '/index.html') {
          headers.set('Cache-Control', 'no-cache, must-revalidate');
        }
        return new Response(assetRes.body, {
          status: assetRes.status,
          statusText: assetRes.statusText,
          headers,
        });
      }

      // Missing JS/CSS/media/static assets MUST return genuine 404 plain text, never SPA HTML
      if (
        pathname.startsWith('/assets/') ||
        pathname.startsWith('/fonts/') ||
        pathname.startsWith('/@') ||
        pathname.startsWith('/src/') ||
        pathname.startsWith('/node_modules/') ||
        STATIC_ASSET_RE.test(pathname)
      ) {
        return plainTextNotFound();
      }

      const indexReq = new Request(new URL('/index.html', request.url).toString(), {
        method: 'GET',
        headers: request.headers,
      });
      const indexRes = await env.ASSETS.fetch(indexReq);
      if (indexRes.ok) {
        const isWrapped = WRAPPED_ROUTE_RE.test(pathname);
        const headers = new Headers(indexRes.headers);
        headers.set('Content-Type', 'text/html; charset=utf-8');
        headers.set('X-Content-Type-Options', 'nosniff');
        headers.set('Cache-Control', 'no-cache, must-revalidate');
        return new Response(indexRes.body, {
          status: isWrapped ? 200 : 404,
          headers,
        });
      }

      return plainTextNotFound();
    }

    return jsonResponse({ error: 'Not Found' }, 404);
  },

  // Scheduled Cron trigger (every 30 minutes) to pre-warm Cloudflare KV
  async scheduled(_event: unknown, env: CloudflareWorkerEnv, ctx: ExecutionContext): Promise<void> {
    const kv = createWorkerKVAdapter(env);
    ctx.waitUntil(
      getAggregatedCodingStats({
        kv,
        githubToken: env.GITHUB_TOKEN,
        forceRefresh: true,
      })
    );
  },
};
