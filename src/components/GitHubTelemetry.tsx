import React, { useEffect, useState } from 'react';
import { 
  GitCommit, 
  GitFork, 
  ExternalLink, 
  Flame, 
  Calendar, 
  Code2, 
  CheckCircle2, 
  TrendingUp, 
  Github,
  Award,
  Clock
} from 'lucide-react';
import { TelemetryHeatmap } from './TelemetryHeatmap';

interface GitHubDay {
  date: string;
  count: number;
  level: number;
}

interface GitHubEvent {
  id: string;
  type: string;
  repoName: string;
  repoUrl: string;
  createdAt: string;
  commitCount?: number;
  headSha?: string;
  ref?: string;
}

interface GitHubTelemetryData {
  username: string;
  avatarUrl: string;
  profileUrl: string;
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: string;
  totalContributions: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  maxDay: number;
  days: GitHubDay[];
  recentEvents: GitHubEvent[];
  languagesMap: Record<string, number>;
}

export const GitHubTelemetry: React.FC = () => {
  const [data, setData] = useState<GitHubTelemetryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredDay, setHoveredDay] = useState<GitHubDay | null>(null);
  const [selectedMonthFilter, setSelectedMonthFilter] = useState<string>('ALL');

  useEffect(() => {
    let active = true;
    const fetchGitHub = async () => {
      try {
        const res = await fetch('/api/github-contributions');
        if (res.ok) {
          const json = await res.json();
          if (active && json) {
            setData(json);
          }
        }
      } catch (err) {
        console.warn('[GitHub telemetry] Error loading GitHub data:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGitHub();
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="p-8 glass-card rounded-2xl relative overflow-hidden animate-pulse space-y-4 border border-emerald-500/20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20" />
          <div className="space-y-2 flex-1">
            <div className="h-5 bg-white/5 rounded w-1/4" />
            <div className="h-3 bg-white/5 rounded w-1/3" />
          </div>
        </div>
        <div className="h-32 bg-white/5 rounded-xl w-full" />
      </div>
    );
  }

  const telemetry = data || {
    username: 'palabhradeep635-star',
    avatarUrl: 'https://avatars.githubusercontent.com/u/239161346?v=4',
    profileUrl: 'https://github.com/palabhradeep635-star',
    publicRepos: 8,
    followers: 0,
    following: 2,
    createdAt: '2025-10-20T12:56:13Z',
    totalContributions: 372,
    activeDays: 43,
    currentStreak: 1,
    longestStreak: 13,
    maxDay: 77,
    days: [],
    recentEvents: [],
    languagesMap: { "C++": 42, "TypeScript": 28, "Python": 18, "C": 12 }
  };

  // Process days into weeks (52 weeks, 7 days per week)
  const daysList = telemetry.days || [];
  
  // Group days by week (Sunday to Saturday)
  const weeks: GitHubDay[][] = [];
  let currentWeek: GitHubDay[] = [];

  daysList.forEach((day, index) => {
    const dayOfWeek = new Date(day.date + 'T00:00:00').getDay(); // 0 = Sun
    if (dayOfWeek === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(day);
    if (index === daysList.length - 1 && currentWeek.length > 0) {
      weeks.push(currentWeek);
    }
  });

  // Extract months for heatmap headers
  const getMonthLabels = () => {
    const labels: { name: string; weekIndex: number }[] = [];
    let lastMonth = -1;

    weeks.forEach((week, wIdx) => {
      if (week.length > 0) {
        const monthNum = new Date(week[0].date + 'T00:00:00').getMonth();
        if (monthNum !== lastMonth) {
          const monthName = new Date(week[0].date + 'T00:00:00').toLocaleString('en-US', { month: 'short' });
          labels.push({ name: monthName, weekIndex: wIdx });
          lastMonth = monthNum;
        }
      }
    });
    return labels;
  };

  const monthLabels = getMonthLabels();

  const getCellColor = (level: number, count: number) => {
    if (count === 0 || level === 0) return 'bg-zinc-900/80 border-white/5 hover:border-emerald-500/40';
    if (level === 1 || count <= 2) return 'bg-emerald-950/90 border-emerald-700/50 hover:bg-emerald-900 shadow-[0_0_8px_rgba(16,185,129,0.2)]';
    if (level === 2 || count <= 5) return 'bg-emerald-700/80 border-emerald-500/60 hover:bg-emerald-600 shadow-[0_0_12px_rgba(16,185,129,0.35)]';
    if (level === 3 || count <= 10) return 'bg-emerald-500 border-emerald-400 hover:bg-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.5)]';
    return 'bg-emerald-400 border-white/90 hover:bg-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.85)]';
  };

  const formatDateLabel = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const formatRelativeTime = (isoStr: string) => {
    try {
      const diff = Date.now() - new Date(isoStr).getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours < 1) return 'Just now';
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      return `${days}d ago`;
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="p-6 sm:p-8 bg-zinc-950/40 border border-emerald-500/20 hover:border-emerald-500/40 rounded-2xl space-y-6 transition-all duration-300 relative overflow-hidden shadow-[0_4px_25px_rgba(16,185,129,0.04)]">
      {/* Top Profile Banner mirroring Codeforces Telemetry */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0 overflow-hidden">
            <Github size={26} className="text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white font-mono">@{telemetry.username}</h3>
              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full border font-semibold text-emerald-400 bg-emerald-950/40 border-emerald-500/40">
                Open Source Specialist
              </span>
            </div>
            <p className="text-xs text-white/40 font-mono mt-0.5">GitHub Contribution Intelligence & Code Telemetry</p>
          </div>
        </div>

        <a
          href={telemetry.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-500/50 rounded-xl text-xs font-mono text-emerald-400 font-semibold transition-all duration-200 self-start sm:self-auto shadow-sm shadow-emerald-500/10"
        >
          <span>VIEW GITHUB PROFILE</span>
          <ExternalLink size={12} />
        </a>
      </div>

      {/* Metric Stats Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-zinc-900/60 border border-white/5 rounded-xl space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-white/40 uppercase">Total Contributions</span>
            <TrendingUp size={12} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-sans text-emerald-400 flex items-baseline gap-1">
            {telemetry.totalContributions}
            <span className="text-[9px] text-white/30 font-mono font-normal">/ 1 yr</span>
          </div>
        </div>

        <div className="p-4 bg-zinc-900/60 border border-white/5 rounded-xl space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-white/40 uppercase">Active Streak</span>
            <Flame size={12} className="text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-sans text-amber-400 flex items-baseline gap-1">
            {telemetry.currentStreak}
            <span className="text-[9px] text-white/30 font-mono font-normal">days ({telemetry.longestStreak} max)</span>
          </div>
        </div>

        <div className="p-4 bg-zinc-900/60 border border-white/5 rounded-xl space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-white/40 uppercase">Active Coding Days</span>
            <Calendar size={12} className="text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-sans text-cyan-400 flex items-baseline gap-1">
            {telemetry.activeDays}
            <span className="text-[9px] text-white/30 font-mono font-normal">days</span>
          </div>
        </div>

        <div className="p-4 bg-zinc-900/60 border border-white/5 rounded-xl space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-white/40 uppercase">Public Repositories</span>
            <GitFork size={12} className="text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-sans text-blue-400">{telemetry.publicRepos}</div>
        </div>
      </div>

      {/* Recent Activity Stream mirroring Codeforces Submissions */}
      {telemetry.recentEvents && telemetry.recentEvents.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-mono text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 border-b border-white/5 pb-2">
            <GitCommit size={14} />
            Recent Open-Source Commits & Push Events
          </h4>
          <div className="space-y-2">
            {telemetry.recentEvents.slice(0, 5).map((evt) => (
              <a
                key={evt.id}
                href={evt.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 bg-zinc-900/40 hover:bg-emerald-950/20 border border-white/5 hover:border-emerald-500/30 rounded-xl flex items-center justify-between group transition-all duration-200"
              >
                <div className="flex items-center gap-3 truncate pr-2">
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded shrink-0">
                    {evt.ref || 'main'}
                  </span>
                  <span className="text-xs font-medium text-white/90 group-hover:text-emerald-400 transition-colors truncate">
                    {evt.repoName}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {evt.commitCount && evt.commitCount > 0 ? (
                    <span className="text-[9px] font-mono text-emerald-300 bg-emerald-950/50 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                      +{evt.commitCount} commits
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono text-white/30 bg-zinc-800 px-1.5 py-0.5 rounded">
                      Update
                    </span>
                  )}
                  <span className="text-[9px] font-mono text-white/40">{formatRelativeTime(evt.createdAt)}</span>
                  <ExternalLink size={12} className="text-white/30 group-hover:text-emerald-400 transition-colors" />
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Language / Tech Arsenal Tags */}
      {telemetry.languagesMap && (
        <div className="pt-2 border-t border-white/5">
          <span className="text-[9px] font-mono text-white/40 uppercase block mb-2">Primary GitHub Languages</span>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(telemetry.languagesMap).map(([lang, pct]) => (
              <span key={lang} className="text-[10px] font-mono text-emerald-300 bg-emerald-950/30 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                {lang} ({pct}%)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
