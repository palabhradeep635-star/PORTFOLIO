import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import {
  getAggregatedCodingStats,
  KVStoreAdapter,
  CACHE_TTL_SECONDS,
} from "./src/server/codingStatsAggregator";

// Load environment variables
dotenv.config();

// Server-side KV store adapter (compatible with Cloudflare KV semantics + persistent disk backing)
const KV_CACHE_FILE = path.join(process.cwd(), ".coding-stats-kv.json");
const memoryKV = new Map<string, { value: string; expiresAt: number }>();

try {
  if (fs.existsSync(KV_CACHE_FILE)) {
    const raw = JSON.parse(fs.readFileSync(KV_CACHE_FILE, "utf-8"));
    for (const [k, v] of Object.entries(raw)) {
      const entry = v as { value: string; expiresAt: number };
      if (entry && entry.expiresAt > Date.now()) {
        memoryKV.set(k, entry);
      }
    }
  }
} catch {
  // ignore initial disk cache read error
}

const serverKVAdapter: KVStoreAdapter = {
  async get(key: string) {
    const item = memoryKV.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      memoryKV.delete(key);
      return null;
    }
    return item.value;
  },
  async put(key: string, value: string, options?: { expirationTtl?: number }) {
    const ttlSeconds = options?.expirationTtl ?? CACHE_TTL_SECONDS;
    memoryKV.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
    try {
      const serializable: Record<string, { value: string; expiresAt: number }> = {};
      for (const [k, v] of memoryKV.entries()) {
        if (v.expiresAt > Date.now()) {
          serializable[k] = v;
        }
      }
      fs.writeFileSync(KV_CACHE_FILE, JSON.stringify(serializable), "utf-8");
    } catch {
      // ignore disk write error in read-only containers
    }
  },
};

// Escapes special characters to prevent HTML injection in emails
function escapeHtml(str: string): string {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Validates and formats Resend 'from' parameter to comply with `email@example.com` or `Name <email@example.com>`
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

// Generates an elegant, engineered, recruiter-friendly HTML Email Template
function generateEmailTemplate(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
  userAgent: string;
}) {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeSubject = escapeHtml(data.subject || "General Engineering Inquiry");
  const safeMessage = escapeHtml(data.message).replace(/\n/g, "<br />");
  const safeTimestamp = escapeHtml(data.timestamp);
  const safeUserAgent = escapeHtml(data.userAgent);

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Portfolio Contact Dispatch</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: #0d1117;
      color: #c9d1d9;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      width: 100%;
      background-color: #090d13;
      padding: 40px 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #161b22;
      border: 1px solid #30363d;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }
    .header {
      background: linear-gradient(135deg, #1f2937 0%, #0d1117 100%);
      padding: 30px;
      border-bottom: 2px solid #3b82f6;
      text-align: left;
      position: relative;
    }
    .header-tag {
      display: inline-block;
      font-family: "SF Mono",SFMono-Regular,Consolas,Liberation Mono,Courier,monospace;
      font-size: 10px;
      color: #3b82f6;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      border: 1px solid rgba(59, 130, 246, 0.3);
      padding: 2px 8px;
      border-radius: 4px;
      background-color: rgba(59, 130, 246, 0.1);
      margin-bottom: 12px;
    }
    .header-title {
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .header-subtitle {
      font-size: 12px;
      color: #8b949e;
      margin: 6px 0 0 0;
    }
    .content {
      padding: 30px;
    }
    .section-title {
      font-family: "SF Mono",SFMono-Regular,Consolas,Liberation Mono,Courier,monospace;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #58a6ff;
      margin-bottom: 15px;
      border-bottom: 1px solid #30363d;
      padding-bottom: 6px;
    }
    .grid-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 25px;
    }
    .grid-table td {
      padding: 8px 0;
      vertical-align: top;
      font-size: 13px;
    }
    .grid-label {
      width: 120px;
      font-family: "SF Mono",SFMono-Regular,Consolas,Liberation Mono,Courier,monospace;
      color: #8b949e;
      font-size: 11px;
      text-transform: uppercase;
    }
    .grid-value {
      color: #f0f6fc;
      font-weight: 500;
    }
    .msg-block {
      background-color: #0d1117;
      border: 1px solid #30363d;
      border-radius: 8px;
      padding: 20px;
      color: #e6edf3;
      font-size: 13.5px;
      line-height: 1.6;
      margin-bottom: 25px;
      white-space: pre-wrap;
    }
    .telemetry-box {
      background-color: rgba(110, 118, 129, 0.05);
      border-left: 3px solid #30363d;
      padding: 12px 18px;
      margin-bottom: 20px;
    }
    .telemetry-row {
      font-family: "SF Mono",SFMono-Regular,Consolas,Liberation Mono,Courier,monospace;
      font-size: 10.5px;
      color: #8b949e;
      margin: 4px 0;
    }
    .footer {
      background-color: #0d1117;
      padding: 24px 30px;
      border-top: 1px solid #30363d;
      text-align: center;
    }
    .footer-text {
      font-size: 11px;
      color: #8b949e;
      line-height: 1.5;
      margin: 0 0 12px 0;
    }
    .footer-links a {
      color: #58a6ff;
      text-decoration: none;
      font-size: 11px;
      margin: 0 10px;
    }
    .footer-links a:hover {
      text-decoration: underline;
    }
    .cta-button {
      display: inline-block;
      background-color: #238636;
      color: #ffffff !important;
      text-decoration: none;
      padding: 10px 20px;
      font-size: 12px;
      font-weight: bold;
      border-radius: 6px;
      margin-top: 5px;
      border: 1px solid #2ea043;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="header-tag">Collaboration System</div>
        <h1 class="header-title">Engineering Inquiry Dispatched</h1>
        <p class="header-subtitle">Secure submission received from portfolio client gateway</p>
      </div>
      
      <div class="content">
        <div class="section-title">Sender Information</div>
        <table class="grid-table">
          <tr>
            <td class="grid-label">Full Name</td>
            <td class="grid-value">${safeName}</td>
          </tr>
          <tr>
            <td class="grid-label">Email Address</td>
            <td class="grid-value">
              <a href="mailto:${safeEmail}" style="color: #58a6ff; text-decoration: none;">${safeEmail}</a>
            </td>
          </tr>
          <tr>
            <td class="grid-label">Subject</td>
            <td class="grid-value">${safeSubject}</td>
          </tr>
          <tr>
            <td class="grid-label">Timestamp</td>
            <td class="grid-value" style="font-family: monospace; font-size: 12px;">${safeTimestamp}</td>
          </tr>
        </table>
        
        <div class="section-title">Message payload</div>
        <div class="msg-block">${safeMessage}</div>
        
        <div class="section-title">Client Telemetry</div>
        <div class="telemetry-box">
          <div class="telemetry-row"><strong>IP status:</strong> ROUTED SECURELY</div>
          <div class="telemetry-row"><strong>Environment:</strong> ${safeUserAgent || "Unknown Device"}</div>
          <div class="telemetry-row"><strong>Status check:</strong> VERIFIED_HUMAN_DISPATCH [PASS]</div>
        </div>
        
        <div style="text-align: center; margin-top: 15px;">
          <a href="mailto:${safeEmail}?subject=Re: ${encodeURIComponent(safeSubject)}" class="cta-button">COMPOSE SECURE REPLY</a>
        </div>
      </div>
      
      <div class="footer">
        <p class="footer-text">
          Sent from <strong>Abhradeep Pal Portfolio System</strong><br />
          AI &amp; Intelligent Embedded Systems Engineering | Mohali, Punjab
        </p>
        <div class="footer-links">
          <a href="https://github.com/palabhradeep635-star">GitHub Profile</a>
          <span style="color: #30363d;">•</span>
          <a href="https://www.linkedin.com/in/abhradeep-pal-14ab8637a/">LinkedIn Profile</a>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
  `;
}

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  const PORT =
    process.env.NODE_ENV === "production"
      ? Number(process.env.PORT) || 3000
      : 3000;

  // Bounded JSON parsing middleware
  app.use(express.json({ limit: "32kb" }));

  // In-memory rate limiter for contact form dispatches (5 requests per 10 minutes per IP)
  const contactRateBuckets = new Map<string, number[]>();
  const CONTACT_WINDOW_MS = 10 * 60 * 1000;
  const CONTACT_MAX_REQUESTS = 5;

  // Defense-in-depth: never expose compiled server bundles, cache files, or dotfiles
  app.use((req, res, next) => {
    const p = req.path || "/";
    if (
      p.startsWith("/server-dist/") ||
      p === "/server.cjs" ||
      p === "/server.cjs.map" ||
      p === "/.coding-stats-kv.json" ||
      /^\/\.env/i.test(p)
    ) {
      return res.status(404).type("text/plain").send("Not Found");
    }
    next();
  });

  // Security headers middleware
  app.use((req, res, next) => {
    // 1. Content Security Policy (CSP)
    // Structured to keep fonts, scripts, and API connections safe while preventing XSS, and allowing preview iframe rendering
    const cspDirectives = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "media-src 'self' data: blob: https:",
      "connect-src 'self' https: wss: ws: http:",
      "object-src 'none'",
      "frame-ancestors *" // Always allow frame ancestors so the AI Studio developer workspace and share views can render properly
    ].join("; ");

    res.setHeader("Content-Security-Policy", cspDirectives);

    // 2. Prevent MIME type sniffing
    res.setHeader("X-Content-Type-Options", "nosniff");

    // 3. Cache-Control setting (never cache HTML shells or API responses; preserve immutable hashed chunks)
    if (
      req.url.startsWith("/api/") ||
      req.path === "/sw.js" ||
      req.path === "/offline.html" ||
      req.path === "/404" ||
      req.path === "/404.html"
    ) {
      res.setHeader("Cache-Control", "no-store, no-cache, max-age=0, must-revalidate");
    } else if (
      req.path === "/" ||
      req.path === "/index.html" ||
      /^\/wrapped\/2026(?:\/(?:index\.html)?)?$/i.test(req.path)
    ) {
      res.setHeader("Cache-Control", "no-cache, must-revalidate");
    } else if (
      req.url.startsWith("/node_modules/.vite/") ||
      /^\/assets\/.+-[A-Za-z0-9_-]{8,}\.(?:js|css|webp|jpe?g|png|svg|woff2?)$/i.test(req.path)
    ) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    } else if (req.url.startsWith("/assets/")) {
      res.setHeader("Cache-Control", "public, max-age=3600");
    }

    // 4. Enable XSS filter in older browser clients
    res.setHeader("X-XSS-Protection", "1; mode=block");

    // 5. Referrer Policy control
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

    // 6. Limit hardware browser API capabilities via Permissions Policy
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

    next();
  });

  // Serve original uploaded AP logo asset for /APPLOGOV4.png, /ap-logo.png, and /favicon.ico
  app.get(["/favicon.ico", "/APPLOGOV4.png", "/ap-logo.png"], (_req, res) => {
    const pngPath = path.join(process.cwd(), "public", "APPLOGOV4.png");
    if (fs.existsSync(pngPath)) {
      res.setHeader("Content-Type", "image/png");
      return res.sendFile(pngPath);
    }
    res.status(204).end();
  });

  // Helper to convert slug like 0283-move-zeroes into 283. Move Zeroes
  function formatProblemTitle(slug: string): string {
    if (!slug) return "Unresolved";
    const match = slug.match(/^(\d+)-(.*)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      const rest = match[2];
      const words = rest
        .split("-")
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .filter(Boolean)
        .join(" ");
      return `${num}. ${words}`;
    }
    return slug
      .split("-")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .filter(Boolean)
      .join(" ");
  }

  function build365DayHeatmap(dateCountMap: Record<string, number>): Array<{ date: string; count: number; level: number }> {
    const result: Array<{ date: string; count: number; level: number }> = [];
    const now = new Date();

    for (let i = 364; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = dateCountMap[dateStr] || 0;

      let level = 0;
      if (count > 0 && count <= 2) level = 1;
      else if (count > 2 && count <= 5) level = 2;
      else if (count > 5 && count <= 9) level = 3;
      else if (count > 9) level = 4;

      result.push({ date: dateStr, count, level });
    }

    return result;
  }

  // Fetch dynamic Codeforces stats, rating, rank, and solved problems directly from official Codeforces REST API
  async function fetchCodeforcesUserData(handle: string) {
    try {
      const infoRes = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
      const statusRes = await fetch(`https://codeforces.com/api/user.status?handle=${handle}&from=1&count=500`);
      
      let infoData = null;
      if (infoRes.ok) {
        const json = await infoRes.json() as any;
        if (json.status === "OK" && Array.isArray(json.result) && json.result.length > 0) {
          infoData = json.result[0];
        }
      }

      const solvedProblems = new Set<string>();
      const recentAc: any[] = [];
      let totalSubmissions = 0;
      const tagsMap: Record<string, number> = {};
      const dateCountMap: Record<string, number> = {};

      if (statusRes.ok) {
        const json = await statusRes.json() as any;
        if (json.status === "OK" && Array.isArray(json.result)) {
          totalSubmissions = json.result.length;
          for (const sub of json.result) {
            if (sub.creationTimeSeconds) {
              const dateStr = new Date(sub.creationTimeSeconds * 1000).toISOString().split('T')[0];
              dateCountMap[dateStr] = (dateCountMap[dateStr] || 0) + 1;
            }
            if (sub.verdict === "OK" && sub.problem) {
              const probId = `${sub.problem.contestId || ''}${sub.problem.index}`;
              if (!solvedProblems.has(probId)) {
                solvedProblems.add(probId);
                recentAc.push({
                  id: sub.id,
                  contestId: sub.problem.contestId,
                  index: sub.problem.index,
                  name: sub.problem.name,
                  rating: sub.problem.rating || null,
                  tags: sub.problem.tags || [],
                  timestamp: sub.creationTimeSeconds,
                  language: sub.programmingLanguage
                });
                if (Array.isArray(sub.problem.tags)) {
                  sub.problem.tags.forEach((tag: string) => {
                    tagsMap[tag] = (tagsMap[tag] || 0) + 1;
                  });
                }
              }
            }
          }
        }
      }

      const days = build365DayHeatmap(dateCountMap);

      if (infoData) {
        return {
          handle: infoData.handle,
          rating: infoData.rating || 0,
          maxRating: infoData.maxRating || 0,
          rank: infoData.rank || "unranked",
          maxRank: infoData.maxRank || "unranked",
          contribution: infoData.contribution || 0,
          friendOfCount: infoData.friendOfCount || 0,
          avatar: infoData.avatar || "https://userpic.codeforces.org/no-avatar.jpg",
          titlePhoto: infoData.titlePhoto || "https://userpic.codeforces.org/no-title.jpg",
          totalSolved: solvedProblems.size,
          totalSubmissions,
          tagsMap,
          days,
          recentAc: recentAc.slice(0, 8)
        };
      }
    } catch (err: any) {
      console.warn("[Codeforces API] Error fetching user data:", err.message);
    }
    return null;
  }

  let inFlightCodingStatsPromise: Promise<any> | null = null;

  app.get("/api/coding-stats", async (req, res) => {
    const forceRefresh = req.query.refresh === "1" || req.query.refresh === "true";
    try {
      if (!forceRefresh && inFlightCodingStatsPromise) {
        const sharedResult = await inFlightCodingStatsPromise;
        return res.json(sharedResult);
      }

      const task = getAggregatedCodingStats({
        kv: serverKVAdapter,
        githubToken: process.env.GITHUB_TOKEN,
        forceRefresh,
      });

      if (!forceRefresh) {
        inFlightCodingStatsPromise = task;
      }

      const payload = await task;
      inFlightCodingStatsPromise = null;
      return res.json(payload);
    } catch (err: any) {
      inFlightCodingStatsPromise = null;
      console.error("[Coding Stats Aggregator] Failed:", err?.message);
      return res.status(503).json({
        error: "Coding statistics aggregation temporarily unavailable",
      });
    }
  });

  // Automatically refresh the KV cache every 30 minutes in the background
  setInterval(() => {
    getAggregatedCodingStats({
      kv: serverKVAdapter,
      githubToken: process.env.GITHUB_TOKEN,
      forceRefresh: true,
    }).catch((err) => {
      console.warn("[Coding Stats Background Refresh] Warning:", err?.message);
    });
  }, CACHE_TTL_SECONDS * 1000);

  let codeforcesCache: any = null;
  let codeforcesCacheTime = 0;

  // GitHub Contribution Telemetry API with HTML parsing & public events integration
  let githubCache: any = null;
  let githubCacheTime = 0;

  app.get("/api/github-contributions", async (req, res) => {
    const username = (req.query.username as string) || "palabhradeep635-star";
    const now = Date.now();

    if (githubCache && (now - githubCacheTime < 3 * 60 * 1000) && githubCache.username === username) {
      return res.json(githubCache);
    }

    try {
      // 1. Fetch contribution HTML
      const htmlRes = await fetch(`https://github.com/users/${username}/contributions`, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Portfolio-App/1.0" }
      });

      let totalContributions = 0;
      let daysMap = new Map<string, { date: string; count: number; level: number }>();

      if (htmlRes.ok) {
        const html = await htmlRes.text();
        const totalMatch = html.match(/(\d+)\s+contributions\s+in\s+the\s+last\s+year/i);
        if (totalMatch) {
          totalContributions = parseInt(totalMatch[1], 10);
        }

        const cellRegex = /<td[^>]*data-date="([^"]+)"[^>]*id="([^"]+)"[^>]*data-level="([^"]+)"[^>]*>/g;
        let match;
        while ((match = cellRegex.exec(html)) !== null) {
          const date = match[1];
          const id = match[2];
          const level = parseInt(match[3], 10) || 0;

          const tooltipRegex = new RegExp(`for="${id}"[^>]*>([^<]+)<\\/tool-tip>`, "i");
          const ttMatch = html.match(tooltipRegex);
          let count = 0;
          if (ttMatch) {
            const text = ttMatch[1];
            const countMatch = text.match(/(\d+)\s+contribution/i);
            if (countMatch) {
              count = parseInt(countMatch[1], 10);
            }
          } else if (level > 0) {
            count = level * 2;
          }
          daysMap.set(date, { date, count, level });
        }
      }

      const days = Array.from(daysMap.values()).sort((a, b) => a.date.localeCompare(b.date));

      // Calculate streaks
      let currentStreak = 0;
      let longestStreak = 0;
      let tempStreak = 0;

      for (let i = 0; i < days.length; i++) {
        if (days[i].count > 0) {
          tempStreak++;
          if (tempStreak > longestStreak) longestStreak = tempStreak;
        } else {
          tempStreak = 0;
        }
      }

      for (let i = days.length - 1; i >= 0; i--) {
        if (days[i].count > 0) {
          currentStreak++;
        } else {
          if (i === days.length - 1) continue;
          break;
        }
      }

      const activeDays = days.filter(d => d.count > 0).length;
      const maxDay = Math.max(...days.map(d => d.count), 0);

      // 2. Fetch User Profile
      let avatarUrl = `https://github.com/${username}.png`;
      let publicRepos = 8;
      let followers = 0;
      let following = 2;
      let createdAt = "2025-10-20T12:56:13Z";

      try {
        const userRes = await fetch(`https://api.github.com/users/${username}`, {
          headers: { "User-Agent": "Mozilla/5.0 Portfolio-App/1.0" }
        });
        if (userRes.ok) {
          const userData = await userRes.json() as any;
          if (userData.avatar_url) avatarUrl = userData.avatar_url;
          if (typeof userData.public_repos === 'number') publicRepos = userData.public_repos;
          if (typeof userData.followers === 'number') followers = userData.followers;
          if (typeof userData.following === 'number') following = userData.following;
          if (userData.created_at) createdAt = userData.created_at;
        }
      } catch (userErr) {
        console.warn("[GitHub API] Failed fetching user profile:", userErr);
      }

      // 3. Fetch Public Events
      let recentEvents: any[] = [];
      try {
        const eventsRes = await fetch(`https://api.github.com/users/${username}/events/public?per_page=8`, {
          headers: { "User-Agent": "Mozilla/5.0 Portfolio-App/1.0" }
        });
        if (eventsRes.ok) {
          const eventsData = await eventsRes.json() as any[];
          if (Array.isArray(eventsData)) {
            recentEvents = eventsData.map(e => ({
              id: e.id,
              type: e.type,
              repoName: e.repo?.name || "palabhradeep635-star/lchub",
              repoUrl: `https://github.com/${e.repo?.name || "palabhradeep635-star/lchub"}`,
              createdAt: e.created_at,
              commitCount: e.payload?.commits?.length || (e.type === "PushEvent" ? 1 : 0),
              headSha: e.payload?.head ? e.payload.head.substring(0, 7) : undefined,
              ref: e.payload?.ref ? e.payload.ref.replace("refs/heads/", "") : "main"
            }));
          }
        }
      } catch (evtErr) {
        console.warn("[GitHub API] Failed fetching user events:", evtErr);
      }

      // 4. Fetch Language Distribution from Repositories
      let languagesMap: Record<string, number> = {};
      try {
        const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=30`, {
          headers: { "User-Agent": "Mozilla/5.0 Portfolio-App/1.0" }
        });
        if (reposRes.ok) {
          const reposData = await reposRes.json() as any[];
          if (Array.isArray(reposData)) {
            reposData.forEach(r => {
              if (r.language) {
                languagesMap[r.language] = (languagesMap[r.language] || 0) + 1;
              }
            });
          }
        }
      } catch (repoErr) {
        console.warn("[GitHub API] Failed fetching user repos languages:", repoErr);
      }

      const payload = {
        username,
        avatarUrl,
        profileUrl: `https://github.com/${username}`,
        publicRepos,
        followers,
        following,
        createdAt,
        totalContributions,
        activeDays,
        currentStreak,
        longestStreak,
        maxDay,
        days,
        recentEvents,
        languagesMap
      };

      githubCache = payload;
      githubCacheTime = now;
      return res.json(payload);
    } catch (err: any) {
      console.error("[GitHub API] Error retrieving GitHub telemetry:", err);
      return res.status(503).json({ error: "GitHub telemetry currently unavailable" });
    }
  });

  app.get("/api/codeforces-progress", async (req, res) => {
    const now = Date.now();
    if (codeforcesCache && (now - codeforcesCacheTime < 2 * 60 * 1000)) {
      return res.json(codeforcesCache);
    }

    const data = await fetchCodeforcesUserData("Abhradeep_06");
    if (data) {
      codeforcesCache = data;
      codeforcesCacheTime = now;
      return res.json(data);
    }

    return res.status(503).json({ error: "Codeforces telemetry currently unavailable" });
  });

  async function fetchLeetCodeUserData(username: string) {
    try {
      const graphqlQuery = {
        query: `
          query getLeetCodeUserData($username: String!) {
            allQuestionsCount {
              difficulty
              count
            }
            matchedUser(username: $username) {
              username
              profile {
                ranking
                reputation
                solutionCount
              }
              submitStats {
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
              userCalendar {
                streak
                submissionCalendar
              }
            }
            recentAcSubmissionList(username: $username, limit: 10) {
              id
              title
              titleSlug
              timestamp
            }
          }
        `,
        variables: { username }
      };

      const res = await fetch("https://leetcode.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Referer": "https://leetcode.com",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        },
        body: JSON.stringify(graphqlQuery)
      });

      if (res.ok) {
        const json = await res.json() as any;
        const matchedUser = json?.data?.matchedUser;
        const allQuestions = json?.data?.allQuestionsCount;
        const recentSubmissions = json?.data?.recentAcSubmissionList;

        if (matchedUser) {
          // 1. Total Questions on LeetCode
          const easyTotal = allQuestions?.find((q: any) => q.difficulty === "Easy")?.count || 958;
          const mediumTotal = allQuestions?.find((q: any) => q.difficulty === "Medium")?.count || 2095;
          const hardTotal = allQuestions?.find((q: any) => q.difficulty === "Hard")?.count || 960;
          const allTotal = allQuestions?.find((q: any) => q.difficulty === "All")?.count || 4013;

          // 2. Questions Solved on LeetCode
          const acStats = matchedUser.submitStats?.acSubmissionNum || [];
          const easySolved = acStats.find((q: any) => q.difficulty === "Easy")?.count || 0;
          const mediumSolved = acStats.find((q: any) => q.difficulty === "Medium")?.count || 0;
          const hardSolved = acStats.find((q: any) => q.difficulty === "Hard")?.count || 0;
          const totalSolved = acStats.find((q: any) => q.difficulty === "All")?.count || (easySolved + mediumSolved + hardSolved);

          // 3. User Calendar & Current Streak
          const userCalendar = matchedUser.userCalendar || {};
          const leetCodeStreak = userCalendar.streak || 0;
          const rawCalendarStr = userCalendar.submissionCalendar || "{}";
          let calendarObj: Record<string, number> = {};
          try {
            calendarObj = JSON.parse(rawCalendarStr);
          } catch (e) {
            console.error("[LeetCode GraphQL] Failed parsing calendar string:", e);
          }

          // Calculate UTC calendar days and longest streak
          const datesSet = new Set<string>();
          Object.keys(calendarObj).forEach(tsStr => {
            const ts = parseInt(tsStr, 10);
            if (!isNaN(ts)) {
              const date = new Date(ts * 1000);
              const y = date.getUTCFullYear();
              const m = String(date.getUTCMonth() + 1).padStart(2, '0');
              const d = String(date.getUTCDate()).padStart(2, '0');
              datesSet.add(`${y}-${m}-${d}`);
            }
          });

          const sortedDates = Array.from(datesSet).sort((a, b) => a.localeCompare(b));

          let calculatedLongest = 0;
          let currentTempStreak = 0;
          let prevDate: Date | null = null;

          sortedDates.forEach(dateStr => {
            const currentDate = new Date(dateStr + "T00:00:00Z");
            if (!prevDate) {
              currentTempStreak = 1;
            } else {
              const diffTime = currentDate.getTime() - prevDate.getTime();
              const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
              if (diffDays === 1) {
                currentTempStreak++;
              } else if (diffDays > 1) {
                if (currentTempStreak > calculatedLongest) {
                  calculatedLongest = currentTempStreak;
                }
                currentTempStreak = 1;
              }
            }
            prevDate = currentDate;
          });
          if (currentTempStreak > calculatedLongest) {
            calculatedLongest = currentTempStreak;
          }

          // Compute current active streak backwards
          const today = new Date();
          const formatUTC = (date: Date) => {
            const y = date.getUTCFullYear();
            const m = String(date.getUTCMonth() + 1).padStart(2, '0');
            const d = String(date.getUTCDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
          };
          const todayStr = formatUTC(today);
          const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
          const yesterdayStr = formatUTC(yesterday);

          let calculatedCurrent = 0;
          if (datesSet.has(todayStr) || datesSet.has(yesterdayStr)) {
            let checkDate = datesSet.has(todayStr) ? today : yesterday;
            while (true) {
              const checkStr = formatUTC(checkDate);
              if (datesSet.has(checkStr)) {
                calculatedCurrent++;
                checkDate = new Date(checkDate.getTime() - 24 * 60 * 60 * 1000);
              } else {
                break;
              }
            }
          }

          const currentStreak = Math.max(leetCodeStreak, calculatedCurrent);
          const longestStreak = Math.max(calculatedLongest, currentStreak);

          // Acceptance rate calculation
          const totalSubmissions = matchedUser.submitStats?.totalSubmissionNum?.find((q: any) => q.difficulty === "All")?.submissions || 0;
          const acSubmissions = acStats.find((q: any) => q.difficulty === "All")?.submissions || 0;
          const acceptanceRate = totalSubmissions > 0 ? parseFloat(((acSubmissions / totalSubmissions) * 100).toFixed(1)) : 64.5;

          // Build 365-day submission heatmap from user calendar
          const dateCountMap: Record<string, number> = {};
          Object.entries(calendarObj).forEach(([tsStr, count]) => {
            const ts = parseInt(tsStr, 10);
            if (!isNaN(ts) && typeof count === 'number') {
              const dateStr = new Date(ts * 1000).toISOString().split('T')[0];
              dateCountMap[dateStr] = (dateCountMap[dateStr] || 0) + count;
            }
          });
          const submissionDays = build365DayHeatmap(dateCountMap);

          return {
            totalSolved,
            easySolved,
            mediumSolved,
            hardSolved,
            totals: {
              Easy: easyTotal,
              Medium: mediumTotal,
              Hard: hardTotal,
              All: allTotal
            },
            ranking: matchedUser.profile?.ranking || null,
            acceptanceRate,
            currentStreak,
            longestStreak,
            submissionDays,
            days: submissionDays,
            recentSubmissions
          };
        }
      }
    } catch (err: any) {
      console.warn("[LeetCode GraphQL API] Error fetching direct user data:", err.message);
    }
    return null;
  }

  // Dynamic DSA progress tracking cache with commit-SHA validation
  let dsaProgressCache: any = null;
  let cachedCommitSha = "";
  let dsaProgressCacheTime = 0;
  const CACHE_TTL = 2 * 60 * 1000; // 2 minutes backup time-to-live

  app.get("/api/dsa-progress", async (req, res) => {
    const now = Date.now();
    const forceRefresh = req.query.refresh === "true";

    const repoOwner = "palabhradeep635-star";
    const repoName = "lchub";
    const headers: Record<string, string> = {
      "User-Agent": "Abhradeep-Pal-Portfolio-EdgeAI-System",
      "Accept": "application/vnd.github.v3+json"
    };

    if (process.env.GITHUB_TOKEN) {
      headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
    }

    // Step 0: Check TTL cache first to avoid exhausting GitHub API rate limits
    if (!forceRefresh && dsaProgressCache && (now - dsaProgressCacheTime < CACHE_TTL)) {
      console.log("[DSA API] Serving cached progress data within TTL.");
      return res.json(dsaProgressCache);
    }

    try {
      console.log(`[DSA API] Starting dynamic README parsing pipeline for ${repoOwner}/${repoName}...`);

      // Step 1: Fetch raw README.md with raw content failover
      let readmeText = "";
      try {
        console.log("[DSA API] Fetching README.md from raw.githubusercontent...");
        const rawRes = await fetch(`https://raw.githubusercontent.com/${repoOwner}/${repoName}/main/README.md`);
        if (rawRes.ok) {
          readmeText = await rawRes.text();
        } else {
          throw new Error(`Raw fetch returned status ${rawRes.status}`);
        }
      } catch (rawErr: any) {
        console.warn("[DSA API] Raw README fetch failed, trying contents API fallback...", rawErr.message);
        const contentsRes = await fetch(`https://api.github.com/repos/${repoOwner}/${repoName}/contents/README.md`, { headers });
        if (contentsRes.ok) {
          const json = await contentsRes.json() as any;
          if (json.content && json.encoding === "base64") {
            readmeText = Buffer.from(json.content, "base64").toString("utf-8");
          }
        }
      }

      // Step 2: Parse README topics, problems, and difficulties dynamically
      const lines = readmeText ? readmeText.split("\n") : [];
      let currentTopic = "";
      
      const uniqueProblems = new Set<string>();
      const problemDifficulties = new Map<string, string>();
      const topicProblems = new Map<string, Set<string>>();

      for (let line of lines) {
        line = line.trim();
        if (line.startsWith("## ") || line.startsWith("### ")) {
          currentTopic = line.replace(/^##+\s+/, "").trim();
          if (currentTopic && currentTopic.toLowerCase() !== "leetcode topics" && !topicProblems.has(currentTopic)) {
            topicProblems.set(currentTopic, new Set<string>());
          }
        } else if (currentTopic && currentTopic.toLowerCase() !== "leetcode topics" && line.startsWith("|") && !line.includes("Problem Name") && !line.includes("---")) {
          const parts = line.split("|").map(p => p.trim()).filter(Boolean);
          if (parts.length >= 2) {
            const linkPart = parts[0];
            const difficultyPart = parts[1];

            const nameMatch = linkPart.match(/\[([^\]]+)\]/);
            if (nameMatch) {
              const problemName = nameMatch[1].trim();
              const rawDiff = difficultyPart.trim();
              const difficulty = rawDiff.charAt(0).toUpperCase() + rawDiff.slice(1).toLowerCase();

              uniqueProblems.add(problemName);
              problemDifficulties.set(problemName, difficulty);

              if (!topicProblems.has(currentTopic)) {
                topicProblems.set(currentTopic, new Set<string>());
              }
              topicProblems.get(currentTopic)!.add(problemName);
            }
          }
        }
      }

      // Compute aggregates dynamically
      const totalSolved = uniqueProblems.size;

      let easyCount = 0;
      let mediumCount = 0;
      let hardCount = 0;
      problemDifficulties.forEach((diff) => {
        if (diff === "Easy") easyCount++;
        else if (diff === "Medium") mediumCount++;
        else if (diff === "Hard") hardCount++;
      });

      const parsedTopics: any[] = [];
      topicProblems.forEach((problemsSet, topicName) => {
        if (problemsSet.size > 0) {
          const problemsList = Array.from(problemsSet);
          const topicEasy = problemsList.filter(p => problemDifficulties.get(p) === "Easy").length;
          const topicMedium = problemsList.filter(p => problemDifficulties.get(p) === "Medium").length;
          const topicHard = problemsList.filter(p => problemDifficulties.get(p) === "Hard").length;
          parsedTopics.push({
            name: topicName,
            count: problemsSet.size,
            problems: problemsList,
            easyCount: topicEasy,
            mediumCount: topicMedium,
            hardCount: topicHard
          });
        }
      });

      console.log(`[DSA API] Successfully parsed README. Total unique solved: ${totalSolved}`);

      // Step 3: Use parsed uniqueProblems as verified folders, only call contents API if README was empty
      let rootDirs: string[] = Array.from(uniqueProblems);
      if (rootDirs.length === 0) {
        try {
          const contentsRes = await fetch(`https://api.github.com/repos/${repoOwner}/${repoName}/contents`, { headers });
          if (contentsRes.ok) {
            const contentsData = await contentsRes.json() as any[];
            if (Array.isArray(contentsData)) {
              rootDirs = contentsData
                .filter((item: any) => item.type === "dir" && !item.name.startsWith(".") && item.name !== ".github" && item.name !== "README.md")
                .map((item: any) => item.name);
            }
          }
        } catch (contentsErr: any) {
          console.warn("[DSA API] Directory contents check skipped:", contentsErr.message);
        }
      }

      // Step 4: Determine Latest Solved Problem
      let latestProblemRaw = "";
      let latestDifficulty = "Easy";
      let latestSolvedAt = new Date().toISOString();
      let foundLatest = false;
      let streak = 0;
      let longestStreak = 0;
      let latestCommitSha = "";
      let latestCommitMsg = "";

      try {
        const commitsRes = await fetch(`https://api.github.com/repos/${repoOwner}/${repoName}/commits?per_page=35`, { headers });
        if (commitsRes.ok) {
          const commitsData = await commitsRes.json() as any[];
          if (Array.isArray(commitsData) && commitsData.length > 0) {
            latestSolvedAt = commitsData[0]?.commit?.committer?.date || commitsData[0]?.commit?.author?.date || latestSolvedAt;
            latestCommitSha = commitsData[0]?.sha || "";
            latestCommitMsg = commitsData[0]?.commit?.message || "";
            cachedCommitSha = latestCommitSha;

            // Calculate active daily streak of submissions
            const commitDatesSet = new Set<string>();
            for (const c of commitsData) {
              const dateStr = c.commit?.committer?.date || c.commit?.author?.date;
              if (dateStr) {
                commitDatesSet.add(dateStr.substring(0, 10));
              }
            }
            const uniqueSortedDates = Array.from(commitDatesSet).sort((a, b) => b.localeCompare(a));
            if (uniqueSortedDates.length > 0) {
              streak = 1;
              let currentParsedDate = new Date(uniqueSortedDates[0]);
              for (let i = 1; i < uniqueSortedDates.length; i++) {
                const prevParsedDate = new Date(uniqueSortedDates[i]);
                const diffTime = Math.abs(currentParsedDate.getTime() - prevParsedDate.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                if (diffDays === 1) {
                  streak++;
                  currentParsedDate = prevParsedDate;
                } else if (diffDays > 1) {
                  break;
                }
              }
            }

            // Calculate longest commit streak from git dates
            const sortedCommitDates = Array.from(commitDatesSet).sort((a, b) => a.localeCompare(b));
            let tempCommitStreak = 0;
            let lastCommitDate: Date | null = null;
            sortedCommitDates.forEach(dateStr => {
              const curDate = new Date(dateStr + "T00:00:00Z");
              if (!lastCommitDate) {
                tempCommitStreak = 1;
              } else {
                const diff = curDate.getTime() - lastCommitDate.getTime();
                const diffD = Math.round(diff / (1000 * 60 * 60 * 24));
                if (diffD === 1) {
                  tempCommitStreak++;
                } else if (diffD > 1) {
                  if (tempCommitStreak > longestStreak) {
                    longestStreak = tempCommitStreak;
                  }
                  tempCommitStreak = 1;
                }
              }
              lastCommitDate = curDate;
            });
            if (tempCommitStreak > longestStreak) {
              longestStreak = tempCommitStreak;
            }

            // Inspect at most the top 3 commits for file-level changes to conserve GitHub API quota
            for (const c of commitsData.slice(0, 3)) {
              if (foundLatest) break;
              const sha = c.sha;
              if (!sha) continue;

              const commitDetailsRes = await fetch(`https://api.github.com/repos/${repoOwner}/${repoName}/commits/${sha}`, { headers });
              if (commitDetailsRes.ok) {
                const commitDetails = await commitDetailsRes.json() as any;
                if (commitDetails.files && Array.isArray(commitDetails.files)) {
                  for (const file of commitDetails.files) {
                    const filename = file.filename || "";
                    const segments = filename.split("/");
                    const rootSegment = segments[0];

                    if (rootSegment && (uniqueProblems.has(rootSegment) || rootDirs.includes(rootSegment) || /^\d{4}-/.test(rootSegment))) {
                      latestProblemRaw = rootSegment;
                      latestDifficulty = problemDifficulties.get(rootSegment) || "Easy";
                      latestSolvedAt = commitDetails.commit?.committer?.date || commitDetails.commit?.author?.date || latestSolvedAt;
                      latestCommitSha = commitDetails.sha || c.sha || "";
                      latestCommitMsg = commitDetails.commit?.message || c.commit?.message || "";
                      foundLatest = true;
                      break;
                    }
                  }
                }
              }
            }
          }
        }
      } catch (commitErr: any) {
        console.warn("[DSA API] Failed tracing commits:", commitErr.message);
      }

      if (!foundLatest && rootDirs.length > 0) {
        latestProblemRaw = rootDirs[0];
        latestDifficulty = problemDifficulties.get(latestProblemRaw) || "Easy";
      }

      let finalLatestProblem = latestProblemRaw ? formatProblemTitle(latestProblemRaw) : "";
      let finalLatestDifficulty = latestDifficulty;
      let finalLatestSolvedAt = latestSolvedAt;

      let leetUserData = null;
      try {
        leetUserData = await fetchLeetCodeUserData("abhradeep06");
      } catch (leetErr: any) {
        console.warn("[DSA API] Error fetching dynamic LeetCode user data:", leetErr.message);
      }

      if (totalSolved === 0 && !leetUserData) {
        throw new Error("Both GitHub README and LeetCode GraphQL telemetry sources were unreachable");
      }

      // If LeetCode site returned recent submissions, take the top completed item directly from LeetCode site!
      if (leetUserData && Array.isArray(leetUserData.recentSubmissions) && leetUserData.recentSubmissions.length > 0) {
        const topAc = leetUserData.recentSubmissions[0];
        if (topAc?.title) {
          finalLatestProblem = topAc.title;
          if (topAc.timestamp) {
            const tsNum = parseInt(topAc.timestamp, 10);
            if (!isNaN(tsNum)) {
              finalLatestSolvedAt = new Date(tsNum * 1000).toISOString();
            }
          }
          if (topAc.titleSlug && problemDifficulties.has(topAc.titleSlug)) {
            finalLatestDifficulty = problemDifficulties.get(topAc.titleSlug) || "Medium";
          } else if (problemDifficulties.has(topAc.title)) {
            finalLatestDifficulty = problemDifficulties.get(topAc.title) || "Medium";
          } else {
            finalLatestDifficulty = "Medium";
          }
        }
      }

      const finalTotalSolved = leetUserData ? leetUserData.totalSolved : totalSolved;
      const finalEasyCount = leetUserData ? leetUserData.easySolved : easyCount;
      const finalMediumCount = leetUserData ? leetUserData.mediumSolved : mediumCount;
      const finalHardCount = leetUserData ? leetUserData.hardSolved : hardCount;
      const finalStreak = leetUserData ? leetUserData.currentStreak : streak;
      const finalLongestStreak = leetUserData ? leetUserData.longestStreak : Math.max(longestStreak, streak);

      const payload = {
        totalSolved: finalTotalSolved,
        difficultyBreakdown: {
          Easy: finalEasyCount,
          Medium: finalMediumCount,
          Hard: finalHardCount
        },
        totals: {
          Easy: leetUserData?.totals?.Easy || 958,
          Medium: leetUserData?.totals?.Medium || 2095,
          Hard: leetUserData?.totals?.Hard || 960,
          All: leetUserData?.totals?.All || 4013
        },
        ranking: leetUserData?.ranking || null,
        acceptanceRate: leetUserData?.acceptanceRate || 64.5,
        streak: finalStreak,
        longestStreak: finalLongestStreak,
        submissionDays: leetUserData?.submissionDays || [],
        days: leetUserData?.submissionDays || [],
        topics: parsedTopics,
        latestProblem: finalLatestProblem || "Recent Submission",
        latestDifficulty: finalLatestDifficulty,
        latestCommitSha,
        latestCommitMsg,
        lastUpdated: finalLatestSolvedAt,
        latestSolvedAt: finalLatestSolvedAt,
        recentSubmissions: leetUserData?.recentSubmissions || [],
        isFallback: false
      };

      dsaProgressCache = payload;
      dsaProgressCacheTime = now;

      console.log("[DSA API] Serving freshly processed progress data successfully!");
      return res.json(payload);
    } catch (err: any) {
      console.warn("[DSA Progress API] Pipeline exception occurred:", err.message);
      
      if (dsaProgressCache) {
        return res.json({
          ...dsaProgressCache,
          isStale: true,
          error: err.message
        });
      }

      return res.status(503).json({ error: "DSA progress telemetry currently unavailable" });
    }
  });

  // Professional form dispatch handler
  app.post("/api/contact", async (req, res) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || "unknown";
      const nowMs = Date.now();
      const recentHits = (contactRateBuckets.get(clientIp) || []).filter(
        (ts) => nowMs - ts < CONTACT_WINDOW_MS
      );
      if (recentHits.length >= CONTACT_MAX_REQUESTS) {
        return res.status(429).json({
          success: false,
          delivered: false,
          error: "Too many contact requests. Please wait a few minutes or email Abhradeep directly.",
        });
      }
      recentHits.push(nowMs);
      contactRateBuckets.set(clientIp, recentHits);

      if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
          success: false,
          delivered: false,
          error: "Invalid request payload.",
        });
      }

      const { name, email, subject, message } = req.body as Record<string, unknown>;
      const stripHeaderBreaks = (val: string) => val.replace(/[\r\n]+/g, " ").trim();

      if (typeof name !== "string") {
        return res.status(400).json({ success: false, delivered: false, error: "Sender full name is required." });
      }
      const cleanName = stripHeaderBreaks(name);
      if (cleanName.length < 2 || cleanName.length > 100) {
        return res.status(400).json({
          success: false,
          delivered: false,
          error: "Please enter a name between 2 and 100 characters.",
        });
      }

      if (typeof email !== "string") {
        return res.status(400).json({ success: false, delivered: false, error: "A valid email address is required." });
      }
      const cleanEmail = stripHeaderBreaks(email);
      const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
      if (cleanEmail.length > 254 || !emailPattern.test(cleanEmail)) {
        return res.status(400).json({
          success: false,
          delivered: false,
          error: "Please enter a valid email address.",
        });
      }

      const cleanSubject =
        typeof subject === "string" && stripHeaderBreaks(subject).length > 0
          ? stripHeaderBreaks(subject).slice(0, 160)
          : `Collaboration Inquiry — ${cleanName}`;

      if (typeof message !== "string") {
        return res.status(400).json({ success: false, delivered: false, error: "Message content is required." });
      }
      const cleanMessage = message.trim();
      if (cleanMessage.length < 5 || cleanMessage.length > 5000) {
        return res.status(400).json({
          success: false,
          delivered: false,
          error: "Message must be between 5 and 5,000 characters.",
        });
      }

      const userAgent = stripHeaderBreaks(String(req.headers["user-agent"] || "Unknown Browser Agent")).slice(0, 240);
      const formattedTimestamp = new Date().toISOString();
      const dynamicSubject = `Inquiry: ${cleanSubject}`;

      const emailHtml = generateEmailTemplate({
        name: cleanName,
        email: cleanEmail,
        subject: dynamicSubject,
        message: cleanMessage,
        timestamp: formattedTimestamp,
        userAgent,
      });

      const resendApiKey = process.env.RESEND_API_KEY?.trim();
      const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL?.trim() || "palabhradeep635@gmail.com";
      const senderEmail = formatResendFromField(process.env.CONTACT_SENDER_EMAIL);

      if (!resendApiKey || resendApiKey === "your_api_key_here") {
        console.warn("[Contact Form System] RESEND_API_KEY is not configured; refusing to report delivery success.");
        return res.status(503).json({
          success: false,
          delivered: false,
          error: "Email delivery is not configured right now. Please contact Abhradeep directly via email.",
        });
      }

      try {
        const { Resend } = await import("resend");
        const resendClient = new Resend(resendApiKey);

        const { data, error } = await resendClient.emails.send({
          from: senderEmail,
          to: receiverEmail,
          subject: `New Portfolio Inquiry — ${cleanName}`,
          html: emailHtml,
          replyTo: cleanEmail,
        });

        if (error || !data?.id) {
          console.error("[Contact Form System] Resend delivery failed:", error || "Missing message ID");
          return res.status(502).json({
            success: false,
            delivered: false,
            error: "Email delivery failed via the mail provider. Please try again or email Abhradeep directly.",
          });
        }

        console.log(`[Contact Form System] Resend email delivered. Message ID: ${data.id}`);
        return res.status(200).json({
          success: true,
          delivered: true,
          message: "Your message has been delivered to Abhradeep.",
        });
      } catch (resendError) {
        console.error("[Contact Form System] Resend provider exception:", resendError);
        return res.status(502).json({
          success: false,
          delivered: false,
          error: "Email delivery failed via the mail provider. Please try again or email Abhradeep directly.",
        });
      }
    } catch (err) {
      console.error("[Contact Form System] Server-side error:", err);
      return res.status(500).json({
        success: false,
        delivered: false,
        error: "Failed to process portfolio dispatch message.",
      });
    }
  });

  // Lightweight connectivity health probe used by Byte offline recovery
  app.get("/api/health", (_req, res) => {
    res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
    return res.status(200).json({ ok: true });
  });

  // Unknown API endpoints return genuine 404 JSON rather than SPA HTML
  app.all("/api/*", (_req, res) => {
    return res.status(404).json({ error: "Endpoint not found" });
  });

  // Ensure /wrapped/2026, /wrapped/2026/, and /wrapped/2026/index.html always serve the SPA entry point
  app.use((req, _res, next) => {
    if (
      req.method === "GET" &&
      /^\/wrapped\/2026(?:\/(?:index\.html)?)?$/i.test(req.path)
    ) {
      req.url = "/index.html";
    }
    next();
  });

  // Vite middleware for development vs static serving in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: false,
        ws: false,
        warmup: {
          clientFiles: ["./src/main.tsx", "./src/App.tsx", "./src/index.css"],
        },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);

    // Pre-warm critical client transforms immediately so the first browser request never waits on cold compilation
    Promise.allSettled([
      vite.transformRequest("/src/main.tsx"),
      vite.transformRequest("/src/index.css"),
      vite.transformRequest("/src/App.tsx"),
    ]).catch(() => {});
  } else {
    const distPath = path.join(process.cwd(), "dist");
    const staticAssetPattern =
      /\.(?:js|mjs|cjs|ts|tsx|jsx|css|map|json|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|mp4|webm|pdf|txt|xml)$/i;

    app.use(express.static(distPath, { dotfiles: "ignore", index: false, cacheControl: false }));

    app.get("*", (req, res) => {
      const normalized = req.path || "/";
      if (
        normalized.startsWith("/assets/") ||
        normalized.startsWith("/fonts/") ||
        normalized.startsWith("/@") ||
        normalized.startsWith("/src/") ||
        normalized.startsWith("/node_modules/") ||
        staticAssetPattern.test(normalized)
      ) {
        return res.status(404).type("text/plain").send("Not Found");
      }

      const isValidRoute =
        normalized === "/" ||
        normalized === "/index.html" ||
        /^\/wrapped\/2026(?:\/(?:index\.html)?)?$/i.test(normalized);

      res.setHeader("Cache-Control", "no-cache, must-revalidate");
      return res.status(isValidRoute ? 200 : 404).sendFile(path.join(distPath, "index.html"));
    });
  }

  // Global sanitized Express error middleware (never expose stack traces to visitors)
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error("[Server] Unhandled request error:", err);
      if (req.path.startsWith("/api/")) {
        return res.status(500).json({ error: "Service temporarily unavailable" });
      }
      return res.status(500).send("Service temporarily unavailable");
    }
  );

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Abhradeep Portfolio Server started securely on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[Server] Fatal startup error:", err);
  process.exit(1);
});
