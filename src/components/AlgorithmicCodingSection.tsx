import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ExternalLink,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Flame,
  Star,
  FolderOpen,
  GitCommit,
  Award,
  Activity,
  BarChart3,
  Layers,
} from 'lucide-react';
import {
  LeetCodeIcon,
  HackerRankIcon,
  CodeChefIcon,
  CodeforcesIcon,
  GitHubIcon,
} from './PlatformIcons';
import { TelemetryHeatmap } from './TelemetryHeatmap';
import type {
  AggregatedCodingStatsResponse,
  SyncStatus,
} from '../server/codingStatsAggregator';

const CLIENT_CACHE_KEY = 'abhradeep_coding_stats_v3';
const CLIENT_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

// Module-level cache and in-flight request deduplication so scrolling, tab switching,
// or component animations never trigger repeated API calls.
let memoryCachedStats: { data: AggregatedCodingStatsResponse; fetchedAt: number } | null = null;
let inFlightClientPromise: Promise<AggregatedCodingStatsResponse> | null = null;

function readClientCache(): { data: AggregatedCodingStatsResponse; fetchedAt: number } | null {
  if (memoryCachedStats) {
    return memoryCachedStats;
  }
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CLIENT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data && typeof parsed.fetchedAt === 'number') {
      memoryCachedStats = parsed;
      return parsed;
    }
  } catch {
    // ignore storage read error
  }
  return null;
}

function writeClientCache(data: AggregatedCodingStatsResponse) {
  const entry = { data, fetchedAt: Date.now() };
  memoryCachedStats = entry;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLIENT_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // ignore storage write error
  }
}

async function fetchCodingStatsOnce(forceRefresh = false): Promise<AggregatedCodingStatsResponse> {
  if (!forceRefresh) {
    const cached = readClientCache();
    if (cached && Date.now() - cached.fetchedAt < CLIENT_CACHE_TTL_MS) {
      return cached.data;
    }
    if (inFlightClientPromise) {
      return inFlightClientPromise;
    }
  }

  const url = forceRefresh ? '/api/coding-stats?refresh=1' : '/api/coding-stats';
  const promise = fetch(url, {
    headers: { Accept: 'application/json' },
  }).then(async (res) => {
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as AggregatedCodingStatsResponse;
    writeClientCache(json);
    return json;
  });

  if (!forceRefresh) {
    inFlightClientPromise = promise;
  }

  try {
    return await promise;
  } finally {
    if (inFlightClientPromise === promise) {
      inFlightClientPromise = null;
    }
  }
}

/**
 * Isolated smooth number transition component.
 * Animates numeric changes using requestAnimationFrame without re-rendering parent sections.
 */
export const AnimatedStatNumber: React.FC<{
  value: number | null | undefined;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
  active?: boolean;
}> = React.memo(
  ({
    value,
    suffix = '',
    prefix = '',
    decimals = 0,
    className = '',
    active = true,
  }) => {
    const [displayValue, setDisplayValue] = useState<number>(0);
    const previousValueRef = useRef<number>(0);

    useEffect(() => {
      if (typeof value !== 'number' || Number.isNaN(value)) return;
      if (!active) {
        setDisplayValue(0);
        previousValueRef.current = 0;
        return;
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        setDisplayValue(value);
        previousValueRef.current = value;
        return;
      }

      const startVal = previousValueRef.current;
      const endVal = value;
      if (startVal === endVal && endVal !== 0) {
        setDisplayValue(endVal);
        return;
      }

      const durationMs = 1150;
      const startTime = performance.now();
      let rafId = 0;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        // Cubic ease-out
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = startVal + (endVal - startVal) * eased;
        setDisplayValue(current);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          previousValueRef.current = endVal;
          setDisplayValue(endVal);
        }
      };

      rafId = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(rafId);
    }, [value, active]);

    if (typeof value !== 'number' || Number.isNaN(value)) {
      return <span className={className}>Unavailable</span>;
    }

    const formatted =
      decimals > 0
        ? displayValue.toFixed(decimals)
        : Math.round(displayValue).toLocaleString('en-IN');

    return (
      <span className={className}>
        {prefix}
        {formatted}
        {suffix}
      </span>
    );
  }
);

const SyncBadge: React.FC<{ status: SyncStatus; note?: string }> = React.memo(({ status, note }) => {
  if (status === 'live') {
    return (
      <span
        title={note || 'Live synchronized from official platform endpoint'}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4ab986]"
      >
        Live
      </span>
    );
  }
  if (status === 'cached') {
    return (
      <span
        title={note || 'Served from 30-minute cache'}
        className="inline-flex items-center gap-1 text-xs font-medium text-[#f59e0b]"
      >
        <Clock size={11} />
        Cached
      </span>
    );
  }
  return (
    <span
      title={note || 'Last confirmed account snapshot'}
      className="inline-flex items-center gap-1 text-xs font-medium text-[#bcb5a8]"
    >
      <ShieldCheck size={11} />
      Snapshot
    </span>
  );
});

function formatSyncTimestamp(isoString?: string): string {
  if (!isoString) return 'Synchronizing…';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date) + ' IST';
  } catch {
    return isoString;
  }
}

type AnalyticsTab = 'overview' | 'leetcode' | 'hackerrank_codechef' | 'codeforces' | 'github';

export const AlgorithmicCodingSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [stats, setStats] = useState<AggregatedCodingStatsResponse | null>(
    () => readClientCache()?.data ?? null
  );
  const [loading, setLoading] = useState<boolean>(() => !readClientCache()?.data);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inViewport, setInViewport] = useState<boolean>(false);

  // Expandable analytics panel state (collapsed by default to keep card compact)
  const [analyticsExpanded, setAnalyticsExpanded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('overview');
  const [selectedLchubTopic, setSelectedLchubTopic] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInViewport(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const loadStats = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
    } else if (!readClientCache()?.data) {
      setLoading(true);
    }
    setErrorMsg(null);

    try {
      const fresh = await fetchCodingStatsOnce(forceRefresh);
      setStats(fresh);
    } catch (err: any) {
      const cached = readClientCache();
      if (cached?.data) {
        setStats(cached.data);
      } else {
        setErrorMsg(err?.message || 'Unable to synchronize live coding statistics');
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let near = false, started = false, lastSync = 0;
    const sync = () => {
      if (!near || document.hidden) return;
      if (!started || Date.now() - lastSync >= CLIENT_CACHE_TTL_MS) {
        started = true; lastSync = Date.now(); void loadStats(false);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting; sync();
    }, {rootMargin: '750px 0px'});
    observer.observe(el);
    const timer = window.setInterval(sync, CLIENT_CACHE_TTL_MS);
    document.addEventListener('visibilitychange',sync);
    return () => {observer.disconnect();window.clearInterval(timer);document.removeEventListener('visibilitychange',sync);};
  }, [loadStats]);

  const lc = stats?.platforms.leetcode;
  const hr = stats?.platforms.hackerrank;
  const cc = stats?.platforms.codechef;
  const cf = stats?.platforms.codeforces;
  const gh = stats?.platforms.github;
  const lchub = stats?.platforms.lchub;

  const activeTopicDetail = useMemo(() => {
    if (!lchub?.topicBreakdown || lchub.topicBreakdown.length === 0) return null;
    if (selectedLchubTopic) {
      return lchub.topicBreakdown.find((t) => t.topic === selectedLchubTopic) || null;
    }
    return lchub.topicBreakdown[0];
  }, [lchub, selectedLchubTopic]);

  return (
    <div id="dsa" ref={sectionRef} className="telemetry-section">
      {/* Section Header */}
      <div className="skills-top">
        <div>
          <div className="eyebrow">
            <span className="rule" />
            <span>Coding activity</span>
          </div>
          <h2 className="subdisplay">
            Algorithmic <em>coding.</em>
          </h2>
        </div>
      </div>

      {/* Single-elevation coding summary */}
      <div className="rounded-3xl bg-[#1b1915] border border-[#2e2a24] p-6 sm:p-8 space-y-6 liquid-glass-card">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* 1. Total Solved */}
          <div className="lg:col-span-3">
            <div className="text-xs font-semibold text-[#ff6746]">
              Total solved
            </div>
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#f3eee5] my-1.5 tabular-nums">
              {loading && !stats ? (
                <span className="inline-block w-24 h-10 bg-[#2a2721] rounded animate-pulse" />
              ) : (
                <AnimatedStatNumber value={stats?.combinedSolved} active={inViewport} />
              )}
            </div>
            <div className="text-xs text-[#9e978b]">
              Across 4 judges
            </div>
          </div>

          {/* 2. Four Platform Logos with Individual Solve Counts */}
          <div className="lg:col-span-6 lg:border-l lg:border-r lg:border-[#2e2a24] lg:px-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {/* LeetCode */}
            <a
              href={lc?.profileUrl || 'https://leetcode.com/u/abhradeep06/'}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-2 transition-opacity hover:opacity-100"
            >
              <div className="flex items-center gap-2">
                <LeetCodeIcon size={17} />
                <span className="text-xs font-medium text-[#bcb5a8] group-hover:text-[#f3eee5] transition-colors">
                  LeetCode
                </span>
                <ExternalLink
                  size={11}
                  className="text-[#7e776b] group-hover:text-[#ffa116] transition-colors ml-auto"
                />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#f3eee5]">
                <AnimatedStatNumber value={lc?.totalSolved} active={inViewport} />
              </div>
            </a>

            {/* HackerRank */}
            <a
              href={hr?.profileUrl || 'https://www.hackerrank.com/profile/25BAI70056'}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-2 sm:border-l sm:border-[#2e2a24] sm:pl-4 transition-opacity hover:opacity-100"
            >
              <div className="flex items-center gap-2">
                <HackerRankIcon size={17} />
                <span className="text-xs font-medium text-[#bcb5a8] group-hover:text-[#f3eee5] transition-colors">
                  HackerRank
                </span>
                <ExternalLink
                  size={11}
                  className="text-[#7e776b] group-hover:text-[#00ea64] transition-colors ml-auto"
                />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#f3eee5]">
                <AnimatedStatNumber value={hr?.totalSolved} active={inViewport} />
              </div>
            </a>

            {/* CodeChef */}
            <a
              href={cc?.profileUrl || 'https://www.codechef.com/users/cuchd_cc_589'}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-2 sm:border-l sm:border-[#2e2a24] sm:pl-4 transition-opacity hover:opacity-100"
            >
              <div className="flex items-center gap-2">
                <CodeChefIcon size={17} />
                <span className="text-xs font-medium text-[#bcb5a8] group-hover:text-[#f3eee5] transition-colors">
                  CodeChef
                </span>
                <ExternalLink
                  size={11}
                  className="text-[#7e776b] group-hover:text-[#d4a373] transition-colors ml-auto"
                />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#f3eee5]">
                <AnimatedStatNumber value={cc?.totalSolved} active={inViewport} />
              </div>
            </a>

            {/* Codeforces */}
            <a
              href={cf?.profileUrl || 'https://codeforces.com/profile/Abhradeep_06'}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-2 sm:border-l sm:border-[#2e2a24] sm:pl-4 transition-opacity hover:opacity-100"
            >
              <div className="flex items-center gap-2">
                <CodeforcesIcon size={17} />
                <span className="text-xs font-medium text-[#bcb5a8] group-hover:text-[#f3eee5] transition-colors">
                  Codeforces
                </span>
                <ExternalLink
                  size={11}
                  className="text-[#7e776b] group-hover:text-[#60a5fa] transition-colors ml-auto"
                />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#f3eee5]">
                <AnimatedStatNumber value={cf?.totalSolved} active={inViewport} />
              </div>
            </a>
          </div>

          {/* 3. GitHub Contributions */}
          <a
            href={gh?.profileUrl || 'https://github.com/palabhradeep635-star'}
            target="_blank"
            rel="noopener noreferrer"
            className="lg:col-span-3 group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitHubIcon size={16} />
                <span className="text-xs font-semibold text-[#bcb5a8] group-hover:text-[#f3eee5] transition-colors">
                  GitHub
                </span>
              </div>
              <ExternalLink
                size={11}
                className="text-[#7e776b] group-hover:text-[#f3eee5] transition-colors"
              />
            </div>

            <div className="my-1.5 flex items-baseline gap-2.5">
              <span className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#f3eee5]">
                <AnimatedStatNumber value={gh?.totalContributions} active={inViewport} />
              </span>
              <span className="text-xs text-[#9e978b] tabular-nums">
                contributions · <AnimatedStatNumber value={gh?.publicRepos} active={inViewport} /> repos
              </span>
            </div>

            <div className="text-xs text-[#8e877b]">
              @{gh?.username || 'palabhradeep635-star'}
            </div>
          </a>
        </div>

        {errorMsg && !stats && (
          <div className="pt-4 border-t border-[#2e2a24] text-xs text-[#f3eee5] flex items-center justify-between">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => loadStats(true)}
              className="px-4 py-1.5 rounded-lg bg-[#ff4f2e] text-[#171511] font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Sync Info + Analytics Toggle */}
        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#2e2a24]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9e978b]">
            <span className="inline-flex items-center gap-1.5 text-[#e4ddd1]">
              <CheckCircle2 size={13} className="text-[#4ab986]" />
              <span>
                {stats?.synchronization?.servedFromCache ? 'Cached' : 'Synced'}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#bcb5a8]">
              {formatSyncTimestamp(stats?.synchronization?.lastSyncedAt)}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => loadStats(true)}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1 text-[#ff6746] hover:text-[#f3eee5] transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh coding statistics"
            >
              <RefreshCw size={11} className={isRefreshing ? 'animate-spin' : ''} />
              <span>{isRefreshing ? 'Syncing…' : 'Refresh'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAnalyticsExpanded((prev) => !prev)}
            aria-expanded={analyticsExpanded}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#24211b] hover:bg-[#ff4f2e] text-[#f3eee5] hover:text-[#171511] border border-[#3a362e] hover:border-[#ff4f2e] text-xs font-semibold transition-all cursor-pointer shrink-0"
          >
            <BarChart3 size={14} />
            <span>{analyticsExpanded ? 'Hide analytics' : 'Detailed analytics'}</span>
            {analyticsExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>

        {/* EXPANDABLE ANALYTICS PANEL */}
        {analyticsExpanded && stats && (
          <div className="pt-6 border-t border-[#35312a] space-y-6 animate-fadeIn">
            {/* Sub-Navigation Tabs inside Expandable Panel */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'overview', label: 'Overview' },
                  { key: 'leetcode', label: `LeetCode (${lc?.totalSolved ?? 0})` },
                  {
                    key: 'hackerrank_codechef',
                    label: `HR (${hr?.totalSolved ?? 0}) & CC (${cc?.totalSolved ?? 0})`,
                  },
                  { key: 'codeforces', label: `Codeforces (${cf?.totalSolved ?? 0})` },
                  { key: 'github', label: `GitHub (${gh?.totalContributions ?? 0})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key as AnalyticsTab)}
                    className={`skill-filter !text-xs ${activeTab === tab.key ? 'is-active' : ''}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* TAB 1: UNIFIED OVERVIEW, HEATMAP & DIFFICULTY BREAKDOWN */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <TelemetryHeatmap
                  title="365-day activity"
                  subtitle="Daily submissions and commits across all connected platforms"
                  days={stats.unifiedActivityDays}
                  platform="all"
                  accentColor="amber"
                  activeDays={stats.combinedActiveDays}
                />

                {/* Platform Contribution Breakdown & LeetCode Difficulty Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Platform Solve Share */}
                  <div className="p-6 rounded-2xl bg-[#141310] border border-[#2e2a24] space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#e4ddd1]">
                        Platform share ({stats.combinedSolved} total)
                      </span>
                      <Layers size={14} className="text-[#ff6746]" />
                    </div>

                    <div className="space-y-3">
                      {[
                        {
                          name: 'LeetCode (@abhradeep06)',
                          count: lc?.totalSolved ?? 0,
                          color: 'bg-[#ffa116]',
                        },
                        {
                          name: 'HackerRank (@25BAI70056)',
                          count: hr?.totalSolved ?? 0,
                          color: 'bg-[#00ea64]',
                        },
                        {
                          name: 'CodeChef (@cuchd_cc_589)',
                          count: cc?.totalSolved ?? 0,
                          color: 'bg-[#d4a373]',
                        },
                        {
                          name: 'Codeforces (@Abhradeep_06)',
                          count: cf?.totalSolved ?? 0,
                          color: 'bg-[#3b82f6]',
                        },
                      ].map((item) => {
                        const pct =
                          stats.combinedSolved > 0
                            ? Math.round((item.count / stats.combinedSolved) * 100)
                            : 0;
                        return (
                          <div key={item.name} className="space-y-1.5">
                            <div className="flex items-center justify-between font-mono text-xs">
                              <span className="text-[#e4ddd1]">{item.name}</span>
                              <span className="text-[#bcb5a8]">
                                <strong className="text-[#f3eee5]">{item.count}</strong> solved ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-[#24211b] overflow-hidden">
                              <div
                                className={`h-full ${item.color} rounded-full transition-all duration-500`}
                                style={{ width: `${Math.max(4, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Difficulty Breakdown */}
                  <div className="p-6 rounded-2xl bg-[#141310] border border-[#2e2a24] space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#e4ddd1]">
                        LeetCode difficulty
                      </span>
                      <Activity size={14} className="text-[#ff6746]" />
                    </div>

                    <div className="space-y-3">
                      {[
                        {
                          label: 'Easy (LeetCode)',
                          solved: lc?.easySolved ?? 0,
                          total: lc?.totalEasy ?? 870,
                          barColor: 'bg-[#4ab986]',
                          textColor: 'text-[#4ab986]',
                        },
                        {
                          label: 'Medium (LeetCode)',
                          solved: lc?.mediumSolved ?? 0,
                          total: lc?.totalMedium ?? 1820,
                          barColor: 'bg-[#f59e0b]',
                          textColor: 'text-[#f59e0b]',
                        },
                        {
                          label: 'Hard (LeetCode)',
                          solved: lc?.hardSolved ?? 0,
                          total: lc?.totalHard ?? 820,
                          barColor: 'bg-[#ff4f2e]',
                          textColor: 'text-[#ff4f2e]',
                        },
                      ].map((tier) => {
                        const pct =
                          tier.total > 0
                            ? Math.min(100, Math.max(3, (tier.solved / tier.total) * 100))
                            : 0;
                        return (
                          <div key={tier.label} className="space-y-1.5">
                            <div className="flex items-center justify-between font-mono text-xs">
                              <span className={tier.textColor}>{tier.label}</span>
                              <span className="text-[#e4ddd1]">
                                <strong>{tier.solved}</strong> / {tier.total}
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-[#24211b] overflow-hidden">
                              <div
                                className={`h-full ${tier.barColor} rounded-full transition-all duration-500`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}

                      <div className="pt-2 border-t border-[#2e2a24] flex items-center justify-between font-mono text-xs text-[#bcb5a8]">
                        <span>Domain &amp; Contest Track Solves (HR + CC + CF)</span>
                        <span className="text-[#f3eee5] font-bold">
                          {stats.combinedDifficulty.unclassifiedTrackSolves} problems
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: LEETCODE & LCHUB ARCHIVE */}
            {activeTab === 'leetcode' && lc && lchub && (
              <div className="space-y-6">
                <TelemetryHeatmap
                  title="LeetCode 365-Day Submission Calendar (@abhradeep06)"
                  subtitle="Official GraphQL submissionCalendar timestamps"
                  days={lc.activityDays}
                  platform="leetcode"
                  accentColor="amber"
                  activeDays={lc.activeDays}
                />

                {/* Interactive lchub Topic Explorer */}
                {lchub.topicBreakdown.length > 0 && (
                  <div className="p-5 rounded-2xl bg-[#141310] border border-[#2e2a24] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2e2a24] pb-3">
                      <div className="text-xs font-semibold text-[#e4ddd1] flex items-center gap-2">
                        <FolderOpen size={14} className="text-[#ff6746]" />
                        <span>
                          lchub C++ archive ({lchub.totalArchived} solutions · {lchub.topicBreakdown.length} topics)
                        </span>
                      </div>
                      <a
                        href={lchub.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-[#ff6746] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Open GitHub Repository</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {lchub.topicBreakdown.map((t) => {
                        const isSelected = (activeTopicDetail?.topic || '') === t.topic;
                        return (
                          <button
                            key={t.topic}
                            type="button"
                            onClick={() => setSelectedLchubTopic(t.topic)}
                            className={`skill-filter !text-xs ${isSelected ? 'is-active' : ''}`}
                          >
                            <span>{t.topic}</span>
                            <span className="opacity-75 ml-1.5">({t.count})</span>
                          </button>
                        );
                      })}
                    </div>

                    {activeTopicDetail && (
                      <div className="p-4 rounded-xl bg-[#1b1915] border border-[#35312a] space-y-3">
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span className="text-[#f3eee5] font-bold">
                            {activeTopicDetail.topic} ({activeTopicDetail.count} problems)
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                          {activeTopicDetail.problems.map((prob) => (
                            <div
                              key={`${prob.number}-${prob.title}`}
                              className="p-3 rounded-xl bg-[#141310] border border-[#2e2a24] flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="font-mono text-[10px] text-[#bcb5a8]">
                                  #{prob.number} ·{' '}
                                  <span
                                    className={
                                      prob.difficulty === 'Easy'
                                        ? 'text-[#4ab986]'
                                        : prob.difficulty === 'Hard'
                                        ? 'text-[#ff4f2e]'
                                        : 'text-[#f59e0b]'
                                    }
                                  >
                                    {prob.difficulty}
                                  </span>
                                </div>
                                <div className="text-xs font-medium text-[#f3eee5] truncate">
                                  {prob.title}
                                </div>
                              </div>
                              <div className="flex items-center gap-2.5 shrink-0 font-mono text-[11px]">
                                <a
                                  href={prob.solutionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#ff6746] hover:underline"
                                >
                                  C++ ↗
                                </a>
                                <a
                                  href={prob.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#bcb5a8] hover:text-[#f3eee5]"
                                >
                                  LC ↗
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Recent Accepted LeetCode Submissions */}
                {lc.recentSubmissions.length > 0 && (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[#bcb5a8]">
                      Recent accepted submissions
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {lc.recentSubmissions.slice(0, 6).map((sub, i) => (
                        <a
                          key={`${sub.titleSlug}-${i}`}
                          href={sub.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3.5 rounded-xl bg-[#141310] hover:bg-[#221f1a] border border-[#2e2a24] hover:border-[#ffa116] flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#f3eee5] truncate">
                              {sub.title}
                            </div>
                            <div className="font-mono text-[10px] text-[#bcb5a8] mt-0.5">
                              {sub.lang.toUpperCase()} · {new Date(sub.timestamp).toLocaleDateString('en-IN')}
                            </div>
                          </div>
                          <ExternalLink size={12} className="text-[#bcb5a8] shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: HACKERRANK & CODECHEF ANALYTICS */}
            {activeTab === 'hackerrank_codechef' && hr && cc && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* HackerRank Star Badges, Counting Methodology & Domain Breakdown */}
                  <div className="p-5 rounded-2xl bg-[#141310] border border-[#2e2a24] space-y-4">
                    <div className="flex items-center justify-between border-b border-[#2e2a24] pb-3">
                      <div className="flex items-center gap-2">
                        <HackerRankIcon size={18} className="text-[#00ea64]" />
                        <span className="font-bold text-sm text-[#f3eee5]">
                          HackerRank Badges &amp; Methodology (@{hr.username})
                        </span>
                      </div>
                      <SyncBadge status={hr.syncStatus} note={hr.statusNote} />
                    </div>

                    {/* Counting Methodology Breakdown (55 Unique Solved vs 86.65 / ~87 Problem Solving Points) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="p-2.5 rounded-xl bg-[#1b1915] border border-[#35312a]">
                        <div className="font-mono text-[10px] uppercase text-[#8e877b]">
                          Unique Solved
                        </div>
                        <div className="text-lg font-bold font-mono text-[#f3eee5] mt-0.5">
                          {hr.uniqueChallengesFetched}
                        </div>
                        <div className="font-mono text-[9px] text-[#bcb5a8]">Paginated REST</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#1b1915] border border-[#35312a]">
                        <div className="font-mono text-[10px] uppercase text-[#8e877b]">
                          Badge Solves
                        </div>
                        <div className="text-lg font-bold font-mono text-[#f3eee5] mt-0.5">
                          {hr.badgeSolvedTotal}
                        </div>
                        <div className="font-mono text-[9px] text-[#bcb5a8]">4 Track Badges</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#1b1915] border border-[#35312a]">
                        <div className="font-mono text-[10px] uppercase text-[#8e877b]">
                          Algo Score
                        </div>
                        <div className="text-lg font-bold font-mono text-[#00ea64] mt-0.5">
                          {hr.problemSolvingPoints ?? 86.65}
                        </div>
                        <div className="font-mono text-[9px] text-[#bcb5a8]">~87 Track Pts</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#1b1915] border border-[#35312a]">
                        <div className="font-mono text-[10px] uppercase text-[#8e877b]">
                          Submissions
                        </div>
                        <div className="text-lg font-bold font-mono text-[#f3eee5] mt-0.5">
                          {hr.totalSubmissions}
                        </div>
                        <div className="font-mono text-[9px] text-[#bcb5a8]">
                          {hr.activeDays} active days
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {hr.badges.map((b) => (
                        <div
                          key={b.name}
                          className="p-3.5 rounded-xl bg-[#1b1915] border border-[#35312a] flex items-center justify-between"
                        >
                          <div>
                            <div className="text-xs font-bold text-[#f3eee5]">{b.name}</div>
                            <div className="font-mono text-[11px] text-[#bcb5a8] mt-0.5">
                              {b.solved} / {b.totalChallenges} challenges
                            </div>
                          </div>
                          <div className="px-2.5 py-1 rounded-lg bg-[#00ea64]/15 text-[#00ea64] font-mono text-xs font-bold flex items-center gap-1">
                            <Star size={12} className="fill-[#00ea64]" />
                            <span>{b.stars}★</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {hr.methodologyNote && (
                      <div className="p-3 rounded-xl bg-[#1b1915] border border-[#35312a] font-mono text-[11px] text-[#bcb5a8] leading-relaxed">
                        {hr.methodologyNote}
                      </div>
                    )}

                    {hr.recentChallenges.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <div className="font-mono text-[11px] uppercase text-[#bcb5a8]">
                          Recent HackerRank Challenges ({hr.uniqueChallengesFetched} indexed)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                          {hr.recentChallenges.map((ch) => (
                            <a
                              key={ch.slug}
                              href={ch.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2.5 rounded-lg bg-[#1b1915] hover:bg-[#25221c] border border-[#35312a] flex items-center justify-between text-xs text-[#e4ddd1] truncate"
                            >
                              <span className="truncate">{ch.name}</span>
                              <ExternalLink size={11} className="text-[#bcb5a8] shrink-0 ml-2" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* CodeChef Profile & Submission Metrics */}
                  <div className="p-5 rounded-2xl bg-[#141310] border border-[#2e2a24] space-y-4">
                    <div className="flex items-center justify-between border-b border-[#2e2a24] pb-3">
                      <div className="flex items-center gap-2">
                        <CodeChefIcon size={18} className="text-[#d4a373]" />
                        <span className="font-bold text-sm text-[#f3eee5]">
                          CodeChef Profile Telemetry (@{cc.username})
                        </span>
                      </div>
                      <SyncBadge status={cc.syncStatus} note={cc.statusNote} />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-[#1b1915] border border-[#35312a]">
                        <div className="font-mono text-[10px] uppercase text-[#bcb5a8]">
                          Problems Solved
                        </div>
                        <div className="text-2xl font-bold font-mono text-[#f3eee5] mt-1">
                          {cc.totalSolved}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#1b1915] border border-[#35312a]">
                        <div className="font-mono text-[10px] uppercase text-[#bcb5a8]">
                          Active Days
                        </div>
                        <div className="text-2xl font-bold font-mono text-[#f3eee5] mt-1">
                          {cc.activeDays}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#1b1915] border border-[#35312a]">
                        <div className="font-mono text-[10px] uppercase text-[#bcb5a8]">
                          Max Streak
                        </div>
                        <div className="text-2xl font-bold font-mono text-[#f3eee5] mt-1">
                          {cc.maxStreak}d
                        </div>
                      </div>
                    </div>

                    <p className="font-mono text-xs text-[#bcb5a8] leading-relaxed">
                      Synchronized directly from CodeChef public profile and{' '}
                      <code className="text-[#e4ddd1]">userDailySubmissionsStats</code> activity log.
                    </p>
                  </div>
                </div>

                <TelemetryHeatmap
                  title="HackerRank 365-Day Submission History (@25BAI70056)"
                  subtitle="Daily challenge submissions from HackerRank REST submission_histories"
                  days={hr.activityDays}
                  platform="all"
                  accentColor="emerald"
                  activeDays={hr.activeDays}
                />

                <TelemetryHeatmap
                  title="CodeChef 365-Day Submission Calendar (@cuchd_cc_589)"
                  subtitle="Verified daily activity extracted from CodeChef profile calendar"
                  days={cc.activityDays}
                  platform="all"
                  accentColor="amber"
                  activeDays={cc.activeDays}
                />
              </div>
            )}

            {/* TAB 4: CODEFORCES CONTEST & VERDICT ANALYTICS */}
            {activeTab === 'codeforces' && cf && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="p-4 rounded-2xl bg-[#141310] border border-[#2e2a24]">
                    <div className="font-mono text-[10px] uppercase text-[#bcb5a8]">Solved Problems</div>
                    <div className="text-2xl font-bold font-mono text-[#f3eee5] mt-1">
                      {cf.totalSolved}
                    </div>
                    <div className="font-mono text-[11px] text-[#bcb5a8] mt-0.5">
                      {cf.acceptedSubmissions} AC verdicts
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#141310] border border-[#2e2a24]">
                    <div className="font-mono text-[10px] uppercase text-[#bcb5a8]">Acceptance Rate</div>
                    <div className="text-2xl font-bold font-mono text-[#f3eee5] mt-1">
                      {cf.acceptanceRate}%
                    </div>
                    <div className="font-mono text-[11px] text-[#bcb5a8] mt-0.5">
                      {cf.totalSubmissions} total submissions
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#141310] border border-[#2e2a24]">
                    <div className="font-mono text-[10px] uppercase text-[#bcb5a8]">Rank / Status</div>
                    <div className="text-xl font-bold font-mono text-[#f3eee5] mt-1 capitalize">
                      {cf.rank}
                    </div>
                    <div className="font-mono text-[11px] text-[#bcb5a8] mt-0.5">
                      {cf.rating > 0 ? `Rating: ${cf.rating}` : 'Official REST API'}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#141310] border border-[#2e2a24]">
                    <div className="font-mono text-[10px] uppercase text-[#bcb5a8]">Active Days</div>
                    <div className="text-2xl font-bold font-mono text-[#f3eee5] mt-1">
                      {cf.activeDays}
                    </div>
                    <div className="font-mono text-[11px] text-[#bcb5a8] mt-0.5">
                      Max streak: {cf.maxStreak}d
                    </div>
                  </div>
                </div>

                {cf.topTags.length > 0 && (
                  <div className="p-5 rounded-2xl bg-[#141310] border border-[#2e2a24] space-y-3">
                    <div className="text-xs font-semibold text-[#bcb5a8]">
                      Problem tags
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {cf.topTags.map((t) => (
                        <span
                          key={t.tag}
                          className="px-3 py-1.5 rounded-xl bg-[#1b1915] border border-[#35312a] font-mono text-xs text-[#e4ddd1]"
                        >
                          #{t.tag} <strong className="text-[#ff6746]">({t.count})</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {cf.recentSolved.length > 0 && (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[#bcb5a8]">
                      Accepted Codeforces problems
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {cf.recentSolved.map((p) => (
                        <a
                          key={p.id}
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3.5 rounded-xl bg-[#141310] hover:bg-[#221f1a] border border-[#2e2a24] hover:border-[#3b82f6] flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#f3eee5] truncate">
                              [{p.id}] {p.name}
                            </div>
                            <div className="font-mono text-[10px] text-[#bcb5a8] mt-0.5 truncate">
                              {p.rating ? `Rating ${p.rating} · ` : ''}
                              {p.tags.slice(0, 3).join(', ')}
                            </div>
                          </div>
                          <ExternalLink size={12} className="text-[#bcb5a8] shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <TelemetryHeatmap
                  title="Codeforces 365-Day Submission Matrix (@Abhradeep_06)"
                  subtitle="Official Codeforces user.status API timestamps"
                  days={cf.activityDays}
                  platform="codeforces"
                  accentColor="amber"
                  activeDays={cf.activeDays}
                />
              </div>
            )}

            {/* TAB 5: GITHUB CONTRIBUTIONS & REPOSITORIES */}
            {activeTab === 'github' && gh && (
              <div className="space-y-6">
                <TelemetryHeatmap
                  title="GitHub 365-Day Contribution Graph (@palabhradeep635-star)"
                  subtitle={`${gh.totalContributions} contributions across ${gh.publicRepos} public repositories`}
                  days={gh.activityDays}
                  platform="github"
                  accentColor="emerald"
                  activeDays={gh.activeDays}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Top Repositories */}
                  <div className="p-5 rounded-2xl bg-[#141310] border border-[#2e2a24] space-y-3">
                    <div className="text-xs font-semibold text-[#e4ddd1] flex items-center justify-between">
                      <span>Public repositories ({gh.publicRepos})</span>
                      <Award size={14} className="text-[#ff6746]" />
                    </div>
                    <div className="space-y-2.5">
                      {gh.topRepos.slice(0, 5).map((repo) => (
                        <a
                          key={repo.name}
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3 rounded-xl bg-[#1b1915] hover:bg-[#25221c] border border-[#35312a] flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#f3eee5] truncate">
                              {repo.name}
                            </div>
                            <div className="text-[11px] text-[#bcb5a8] truncate mt-0.5">
                              {repo.description}
                            </div>
                          </div>
                          <div className="text-xs font-medium text-[#ff6746] shrink-0">
                            {repo.language} ↗
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Languages & Recent Commits */}
                  <div className="p-6 rounded-2xl bg-[#141310] border border-[#2e2a24] space-y-4">
                    <div className="text-xs font-semibold text-[#e4ddd1] flex items-center justify-between">
                      <span>Languages &amp; recent commits</span>
                      <GitCommit size={14} className="text-[#ff6746]" />
                    </div>

                    {gh.topLanguages.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {gh.topLanguages.map((l) => (
                          <span
                            key={l.language}
                            className="px-3 py-1 rounded-lg bg-[#1b1915] border border-[#35312a] font-mono text-xs text-[#e4ddd1]"
                          >
                            {l.language} · <strong>{l.percentage}%</strong>
                          </span>
                        ))}
                      </div>
                    )}

                    {gh.recentCommits.length > 0 && (
                      <div className="space-y-2">
                        {gh.recentCommits.slice(0, 5).map((c, idx) => (
                          <a
                            key={`${c.id}-${idx}`}
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2.5 rounded-xl bg-[#1b1915] hover:bg-[#25221c] border border-[#35312a] flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-mono text-[10px] text-[#ff6746] mr-2">
                                [{c.id}]
                              </span>
                              <span className="text-[#e4ddd1] truncate">{c.message}</span>
                            </div>
                            <span className="font-mono text-[10px] text-[#bcb5a8] shrink-0">
                              {c.repo}
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
