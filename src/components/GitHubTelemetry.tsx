import React, { useCallback, useEffect, useState } from 'react';
import { GitCommit, ExternalLink } from 'lucide-react';
import { HeatmapDay, TelemetryHeatmap } from './TelemetryHeatmap';
import { PROFILE } from '../constants';
import { InlineApiFallback } from '../features/fallback/InlineApiFallback';
import { SlowConnectionBanner } from '../features/fallback/SlowConnectionBanner';
import {
  fetchJsonWithTimeout,
  readTelemetryCache,
  writeTelemetryCache
} from '../features/fallback/fallbackConfig';

export interface GitHubTelemetryData {
  username?: string;
  totalContributions?: number | null;
  publicRepos?: number | null;
  activeDays?: number | null;
  peakDayCount?: number | null;
  days?: HeatmapDay[];
  contributions?: { date: string; count: number; level?: number }[];
  total?: Record<string, number>;
}

export interface GitHubTelemetryProps {
  username?: string;
}

export const GitHubTelemetry: React.FC<GitHubTelemetryProps> = ({
  username = 'palabhradeep635-star'
}) => {
  const cacheKey = `github_${username}`;
  const [data, setData] = useState<GitHubTelemetryData | null>(() => {
    const cached = readTelemetryCache<GitHubTelemetryData>(cacheKey);
    return cached?.data ?? null;
  });
  const [cachedAt, setCachedAt] = useState<string | null>(() => {
    const cached = readTelemetryCache<GitHubTelemetryData>(cacheKey);
    return cached?.cachedAt ?? null;
  });
  const [isUsingCache, setIsUsingCache] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSlow, setIsSlow] = useState<boolean>(false);
  const [failed, setFailed] = useState<boolean>(false);
  const [retryAttempt, setRetryAttempt] = useState<number>(0);

  const loadGitHub = useCallback(
    async (isManualRetry = false) => {
      setLoading(true);
      setIsSlow(false);
      if (isManualRetry) {
        setRetryAttempt((n) => n + 1);
      }

      try {
        const json = await fetchJsonWithTimeout<GitHubTelemetryData>(
          `/api/github-contributions?username=${encodeURIComponent(username)}`,
          {
            onSlow: () => setIsSlow(true)
          }
        );
        setData(json);
        const ts = writeTelemetryCache(cacheKey, json);
        setCachedAt(ts);
        setIsUsingCache(false);
        setFailed(false);
        setRetryAttempt(0);
      } catch {
        const cached = readTelemetryCache<GitHubTelemetryData>(cacheKey);
        if (cached?.data) {
          setData(cached.data);
          setCachedAt(cached.cachedAt);
          setIsUsingCache(true);
        }
        setFailed(true);
      } finally {
        setLoading(false);
        setIsSlow(false);
      }
    },
    [cacheKey, username]
  );

  useEffect(() => {
    loadGitHub(false);
  }, [loadGitHub]);

  const heatmapDays: HeatmapDay[] = React.useMemo(() => {
    if (Array.isArray(data?.days) && data.days.length > 0) {
      return data.days;
    }
    if (Array.isArray(data?.contributions)) {
      return data.contributions.map((c) => ({ date: c.date, count: c.count }));
    }
    return [];
  }, [data]);

  const totalCount =
    data?.totalContributions ??
    (data?.total
      ? Object.values(data.total).reduce((sum, v) => sum + (Number(v) || 0), 0)
      : null);

  return (
    <div className="telemetry-card space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#454139] pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <GitCommit size={16} className="text-[#ff6746]" />
            <h3 className="text-lg font-bold text-[#f3eee5]">
              GitHub Open-Source &amp; Commit Telemetry
            </h3>
            <span className="font-mono text-xs text-[#bcb5a8]">· @{username}</span>
          </div>
          <p className="text-xs font-mono text-[#bcb5a8] mt-1">
            Live contribution activity across engineering repositories
          </p>
        </div>

        <a
          href={PROFILE.actualGithub}
          target="_blank"
          rel="noopener noreferrer"
          className="pill dark-pill text-xs font-mono self-start sm:self-auto"
        >
          <span>GitHub Profile</span>
          <ExternalLink size={13} />
        </a>
      </div>

      {loading && isSlow && (
        <SlowConnectionBanner
          visible
          inline
          theme="dark"
          contextLabel="Still syncing live GitHub contributions. You can keep exploring while Byte waits."
        />
      )}

      {failed && isUsingCache && heatmapDays.length > 0 && (
        <InlineApiFallback
          serviceName="GitHub Telemetry"
          onRetry={() => loadGitHub(true)}
          isRetrying={loading}
          retryAttempt={retryAttempt}
          hasCachedData
          cachedAt={cachedAt}
          profileUrl={PROFILE.actualGithub}
          profileLabel="GitHub Profile"
        />
      )}

      {loading && heatmapDays.length === 0 ? (
        <div className="h-28 rounded-2xl bg-[#23201b] border border-[#35312a] animate-pulse" />
      ) : heatmapDays.length > 0 ? (
        <TelemetryHeatmap
          title="GitHub 365-Day Contribution Graph"
          subtitle={
            totalCount != null
              ? `${totalCount} verified contributions across @${username}`
              : `Contribution matrix for @${username}`
          }
          days={heatmapDays}
          platform="github"
          accentColor="amber"
          activeDays={data?.activeDays ?? undefined}
          peakCount={data?.peakDayCount ?? undefined}
        />
      ) : (
        <InlineApiFallback
          serviceName="GitHub Telemetry"
          onRetry={() => loadGitHub(true)}
          isRetrying={loading}
          retryAttempt={retryAttempt}
          profileUrl={PROFILE.actualGithub}
          profileLabel={`github.com/${username}`}
        />
      )}
    </div>
  );
};
