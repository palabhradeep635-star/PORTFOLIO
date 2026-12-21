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
  RESEND_API_KEY?: string;
  CONTACT_RECEIVER_EMAIL?: string;
  CONTACT_SENDER_EMAIL?: string;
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

function formatResendFromField(rawSender?: string): string {
  const defaultEmail = "onboarding@resend.dev";
  const defaultSender = `Abhradeep Portfolio <${defaultEmail}>`;

  if (!rawSender || typeof rawSender !== "string") {
    return defaultSender;
  }

  const trimmed = rawSender.trim().replace(/^["']|["']$/g, "");
  if (!trimmed) {
    return defaultSender;
  }

  // Format 1: Name <email@domain.ext>
  const nameWithEmailRegex = /^.+ <[^\s@]+@[^\s@]+\.[^\s@]+>$/;
  if (nameWithEmailRegex.test(trimmed)) {
    return trimmed;
  }

  // Format 2: Standard email address email@domain.ext
  const pureEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (pureEmailRegex.test(trimmed)) {
    return `Abhradeep Portfolio <${trimmed}>`;
  }

  // Format 3: String containing an email address anywhere inside it
  const extractEmailMatch = trimmed.match(/([^\s@]+@[^\s@]+\.[^\s@]+)/);
  if (extractEmailMatch) {
    const extractedEmail = extractEmailMatch[1];
    const namePart = trimmed.replace(extractedEmail, "").replace(/[<>():]/g, "").trim();
    if (namePart) {
      return `${namePart} <${extractedEmail}>`;
    }
    return `Abhradeep Portfolio <${extractedEmail}>`;
  }

  // Format 4: String without an email address (e.g. "Abhradeep Pal")
  const sanitizedName = trimmed.replace(/[<>():]/g, "").trim();
  return `${sanitizedName || "Abhradeep Portfolio"} <${defaultEmail}>`;
}

const contactBuckets = new Map<string, number[]>();
const CONTACT_WINDOW_MS = 600000;
const CONTACT_MAX_REQUESTS = 5;

async function handleContact(request: Request, env: CloudflareWorkerEnv): Promise<Response> {
  const reply = (body: object, status: number, extra: Record<string,string> = {}) =>
    jsonResponse(body, status, { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': new URL(request.url).origin, ...extra });
  const fail = (error: string, status = 400, extra: Record<string,string> = {}) =>
    reply({ success: false, delivered: false, error }, status, extra);
  if (request.method !== 'POST') return fail('Method not allowed', 405, { Allow: 'POST' });
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return fail('Origin not allowed', 403);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) return fail('Expected JSON payload', 415);
  const now = Date.now();
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  for (const [key, hits] of contactBuckets) {
    if (!hits.some(ts => now - ts < CONTACT_WINDOW_MS)) contactBuckets.delete(key);
  }
  const hits = (contactBuckets.get(ip) || []).filter(ts => now - ts < CONTACT_WINDOW_MS);
  if (hits.length >= CONTACT_MAX_REQUESTS || (!contactBuckets.has(ip) && contactBuckets.size >= 10000))
    return fail('Too many contact requests. Please wait a few minutes or email Abhradeep directly.', 429, { 'Retry-After': '600' });
  contactBuckets.set(ip, [...hits, now]);
  try {
    const reader = request.body?.getReader();
    if (!reader) return fail('Invalid request payload.');
    const decoder = new TextDecoder();
    let raw = '', size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32768) { await reader.cancel(); return fail('Request too large.', 413); }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    let body: Record<string, unknown>;
    try { body = JSON.parse(raw); } catch { return fail('Invalid request payload.'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid request payload.');
    const strip = (v: string) => v.replace(/[\r\n]+/g, ' ').trim();
    const name = typeof body.name === 'string' ? strip(body.name) : '';
    const email = typeof body.email === 'string' ? strip(body.email) : '';
    const subject = typeof body.subject === 'string' ? strip(body.subject).slice(0,160) : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (name.length < 2 || name.length > 100) return fail('Please enter a name between 2 and 100 characters.');
    if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) return fail('Please enter a valid email address.');
    if (message.length < 5 || message.length > 5000) return fail('Message must be between 5 and 5,000 characters.');
    const key = env.RESEND_API_KEY?.trim();
    if (!key || key === 'your_api_key_here') return fail('Email delivery is not configured right now. Please contact Abhradeep directly via email.', 503);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          from: formatResendFromField(env.CONTACT_SENDER_EMAIL),
          to: [env.CONTACT_RECEIVER_EMAIL?.trim() || 'palabhradeep635@gmail.com'],
          reply_to: email,
          subject: 'New Portfolio Inquiry — ' + name,
          text: ['Name: ' + name, 'Email: ' + email, 'Subject: ' + (subject || 'Collaboration Inquiry'), 'Timestamp: ' + new Date().toISOString(), '', message].join('\n'),
        }),
      });
      const result = await response.json() as { id?: string };
      if (!response.ok || !result.id) return fail('Email delivery failed via the mail provider. Please try again or email Abhradeep directly.', 502);
      return reply({ success: true, delivered: true, message: 'Your message has been accepted by the email provider.' }, 200);
    } catch {
      return fail('Email delivery failed via the mail provider. Please try again or email Abhradeep directly.', 502);
    } finally { clearTimeout(timer); }
  } catch { return fail('Failed to process portfolio dispatch message.', 500); }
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

    if (pathname === '/api/contact') {
      return handleContact(request, env);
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
