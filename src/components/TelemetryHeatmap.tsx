import React, { useState, useMemo } from 'react';
import { Calendar } from 'lucide-react';

export interface HeatmapDay {
  date: string;
  count: number;
  level: number;
}

interface TelemetryHeatmapProps {
  title: string;
  subtitle?: string;
  days: HeatmapDay[];
  platform: 'leetcode' | 'codeforces' | 'github' | 'all';
  accentColor: 'amber' | 'cyan' | 'emerald' | 'blue';
  peakCount?: number;
  activeDays?: number;
  totalCountText?: string;
}

const HeatmapCell = React.memo(({ day, accentColor, onHover }: { day: HeatmapDay; accentColor: string; onHover: (d: HeatmapDay | null) => void }) => {
  const { style, className } = useMemo(() => {
    if (!day || day.count <= 0) {
      return {
        className: 'w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-[2px] bg-zinc-900/80 border border-white/5 transition-all duration-150 cursor-pointer hover:border-white/40 hover:scale-125 hover:z-20',
        style: {}
      };
    }

    let rgb = '16, 185, 129'; // emerald
    if (accentColor === 'amber') rgb = '245, 158, 11';
    else if (accentColor === 'cyan') rgb = '6, 182, 212';
    else if (accentColor === 'blue') rgb = '99, 102, 241';

    const count = day.count;
    // Dynamic glow calculation scaling proportionally with number of submissions
    const blurRadius = Math.min(4 + count * 2.2, 28);
    const shadowAlpha = Math.min(0.4 + count * 0.07, 0.95);
    const bgAlpha = Math.min(0.3 + count * 0.08, 0.95);
    const borderAlpha = Math.min(0.5 + count * 0.08, 1.0);
    const brightness = 100 + Math.min(count * 10, 80);

    const shadow = `0 0 ${blurRadius}px rgba(${rgb}, ${shadowAlpha}), inset 0 0 ${Math.min(count * 2, 6)}px rgba(255, 255, 255, ${Math.min(count * 0.06, 0.6)})`;

    return {
      className: `w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-[2px] border transition-all duration-150 cursor-pointer hover:scale-150 hover:z-30 ${count >= 8 ? 'animate-pulse' : ''}`,
      style: {
        backgroundColor: `rgba(${rgb}, ${bgAlpha})`,
        borderColor: `rgba(${rgb}, ${borderAlpha})`,
        boxShadow: shadow,
        filter: `brightness(${brightness}%)`,
      }
    };
  }, [day, accentColor]);

  return (
    <div
      onMouseEnter={() => onHover(day)}
      onMouseLeave={() => onHover(null)}
      className={className}
      style={style}
    />
  );
});
HeatmapCell.displayName = 'HeatmapCell';

export const TelemetryHeatmap: React.FC<TelemetryHeatmapProps> = React.memo(({
  title,
  subtitle,
  days,
  platform,
  accentColor,
  peakCount,
  activeDays,
  totalCountText,
}) => {
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);
  const [viewWeeks, setViewWeeks] = useState<52 | 26 | 16>(52);

  // Memoize active days source array
  const daysToShow = useMemo(() => {
    return days && days.length > 0 ? days : generateDefault365Days(platform);
  }, [days, platform]);

  // Memoize weeks grouping and month labels
  const { displayWeeks, monthLabels } = useMemo(() => {
    const allWeeks: HeatmapDay[][] = [];
    let currentWeek: HeatmapDay[] = [];

    daysToShow.forEach((day, index) => {
      const dayOfWeek = new Date(day.date + 'T00:00:00').getDay();
      if (dayOfWeek === 0 && currentWeek.length > 0) {
        allWeeks.push(currentWeek);
        currentWeek = [];
      }
      currentWeek.push(day);
      if (index === daysToShow.length - 1 && currentWeek.length > 0) {
        allWeeks.push(currentWeek);
      }
    });

    const display = allWeeks.slice(-viewWeeks);

    const labels: { name: string; weekIndex: number }[] = [];
    let lastMonth = -1;

    display.forEach((week, wIdx) => {
      if (week.length > 0) {
        const monthNum = new Date(week[0].date + 'T00:00:00').getMonth();
        if (monthNum !== lastMonth) {
          const monthName = new Date(week[0].date + 'T00:00:00').toLocaleString('en-US', { month: 'short' });
          labels.push({ name: monthName, weekIndex: wIdx });
          lastMonth = monthNum;
        }
      }
    });

    return { displayWeeks: display, monthLabels: labels };
  }, [daysToShow, viewWeeks]);

  const themeTextClass = useMemo(() => {
    if (accentColor === 'amber') return 'text-amber-400';
    if (accentColor === 'cyan') return 'text-cyan-400';
    if (accentColor === 'blue') return 'text-blue-400';
    return 'text-emerald-400';
  }, [accentColor]);

  const formatDateLabel = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="p-4 sm:p-5 bg-zinc-900/40 border border-white/5 rounded-xl space-y-4 overflow-hidden relative">
      {/* Heatmap Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar size={15} className={themeTextClass} />
          <div>
            <h4 className={`text-xs font-mono font-bold ${themeTextClass} uppercase tracking-wider`}>
              {title}
            </h4>
            {subtitle && <p className="text-[10px] text-white/40 font-mono">{subtitle}</p>}
          </div>
        </div>

        {/* Mobile / Screen View Controls */}
        <div className="flex items-center gap-2">
          {peakCount !== undefined && (
            <div className="text-[10px] font-mono text-white/40 hidden md:block mr-2">
              Peak Day: <span className={`${themeTextClass} font-bold`}>{peakCount} activity</span>
            </div>
          )}

          {/* View Range Pills for Mobile & Desktop */}
          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-white/10 text-[9px] font-mono">
            <span className="text-white/40 px-1 hidden sm:inline">Range:</span>
            <button
              onClick={() => setViewWeeks(16)}
              className={`px-2 py-0.5 rounded transition-colors ${
                viewWeeks === 16 ? 'bg-white/15 text-white font-bold' : 'text-white/40 hover:text-white'
              }`}
              title="Fit mobile screen (16 weeks)"
            >
              16w
            </button>
            <button
              onClick={() => setViewWeeks(26)}
              className={`px-2 py-0.5 rounded transition-colors ${
                viewWeeks === 26 ? 'bg-white/15 text-white font-bold' : 'text-white/40 hover:text-white'
              }`}
              title="Half Year (26 weeks)"
            >
              26w
            </button>
            <button
              onClick={() => setViewWeeks(52)}
              className={`px-2 py-0.5 rounded transition-colors ${
                viewWeeks === 52 ? 'bg-white/15 text-white font-bold' : 'text-white/40 hover:text-white'
              }`}
              title="Full Year (52 weeks)"
            >
              52w
            </button>
          </div>
        </div>
      </div>

      {/* Swipe touch hint for mobile screens when 52w is selected */}
      {viewWeeks === 52 && (
        <div className="sm:hidden flex items-center justify-between text-[9px] font-mono text-white/40 bg-zinc-950/60 px-2.5 py-1 rounded-md border border-white/5">
          <span>← Swipe horizontally to view full 365 days</span>
          <span className="text-cyan-400 font-semibold">Touch Scroll</span>
        </div>
      )}

      {/* Responsive Heatmap Matrix Scroll Area */}
      <div className="relative overflow-hidden rounded-lg">
        <div className="overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/10 touch-pan-x">
          <div className="min-w-[580px] sm:min-w-[650px] space-y-1.5 pt-1">
            {/* Month Header */}
            <div className="flex text-[9px] font-mono text-white/40 pl-6 relative h-4">
              {monthLabels.map((m, idx) => (
                <span
                  key={idx}
                  style={{ left: `${(m.weekIndex / (displayWeeks.length || 1)) * 100}%` }}
                  className="absolute"
                >
                  {m.name}
                </span>
              ))}
            </div>

            {/* Matrix Grid Days */}
            <div className="flex gap-1">
              {/* Day Labels */}
              <div className="flex flex-col justify-between text-[8px] font-mono text-white/30 pr-1 py-0.5 select-none shrink-0">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>

              {/* Weeks Columns */}
              <div className="flex-1 flex gap-1">
                {displayWeeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1 flex-1 min-w-[8px]">
                    {week.map((day, dIdx) => (
                      <HeatmapCell
                        key={dIdx}
                        day={day}
                        accentColor={accentColor}
                        onHover={setHoveredDay}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hover Status Bar & Legend */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-white/5 text-[10px] font-mono">
        <div className="text-white/70 flex items-center gap-2">
          {hoveredDay ? (
            <>
              <span className={`w-2 h-2 rounded-full ${themeTextClass} animate-ping`} />
              <span className="font-bold text-white">{hoveredDay.count} activities / submissions</span>
              <span className="text-white/40">on {formatDateLabel(hoveredDay.date)}</span>
            </>
          ) : (
            <span className="text-white/40 italic">Hover/tap any matrix cell to inspect daily activity</span>
          )}
        </div>

        {/* Color Legend */}
        <div className="flex items-center gap-1.5 text-white/40 text-[9px]">
          <span>Less</span>
          <div className="w-2.5 h-2.5 rounded-[2px] bg-zinc-900 border border-white/5" />
          <div className={`w-2.5 h-2.5 rounded-[2px] ${accentColor === 'amber' ? 'bg-amber-950' : accentColor === 'cyan' ? 'bg-cyan-950' : accentColor === 'blue' ? 'bg-blue-950' : 'bg-emerald-950'}`} />
          <div className={`w-2.5 h-2.5 rounded-[2px] ${accentColor === 'amber' ? 'bg-amber-700' : accentColor === 'cyan' ? 'bg-cyan-700' : accentColor === 'blue' ? 'bg-blue-700' : 'bg-emerald-700'}`} />
          <div className={`w-2.5 h-2.5 rounded-[2px] ${accentColor === 'amber' ? 'bg-amber-500' : accentColor === 'cyan' ? 'bg-cyan-500' : accentColor === 'blue' ? 'bg-blue-500' : 'bg-emerald-500'}`} />
          <div className={`w-2.5 h-2.5 rounded-[2px] ${accentColor === 'amber' ? 'bg-amber-400' : accentColor === 'cyan' ? 'bg-cyan-400' : accentColor === 'blue' ? 'bg-blue-400' : 'bg-emerald-400'}`} />
          <span>More</span>
        </div>
      </div>
    </div>
  );
});
TelemetryHeatmap.displayName = 'TelemetryHeatmap';

// Module-level memoized cache for generateDefault365Days
const DEFAULT_DAYS_CACHE: Record<string, HeatmapDay[]> = {};

export function generateDefault365Days(platform: 'leetcode' | 'codeforces' | 'github' | 'all'): HeatmapDay[] {
  if (DEFAULT_DAYS_CACHE[platform]) {
    return DEFAULT_DAYS_CACHE[platform];
  }

  const days: HeatmapDay[] = [];
  const now = new Date();
  const baseSeed = platform === 'leetcode' ? 14 : platform === 'codeforces' ? 7 : platform === 'all' ? 10 : 21;

  for (let i = 364; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayOfWeek = d.getDay();
    
    const cycle = Math.sin((365 - i) * 0.15 + baseSeed) * 0.5 + 0.5;
    let count = 0;
    
    if (cycle > 0.4 || dayOfWeek === 2 || dayOfWeek === 4 || dayOfWeek === 6) {
      count = Math.floor(cycle * (platform === 'leetcode' ? 8 : platform === 'codeforces' ? 6 : platform === 'all' ? 14 : 12));
    }

    let level = 0;
    if (count > 0 && count <= 2) level = 1;
    else if (count > 2 && count <= 5) level = 2;
    else if (count > 5 && count <= 9) level = 3;
    else if (count > 9) level = 4;

    days.push({
      date: dateStr,
      count,
      level,
    });
  }

  DEFAULT_DAYS_CACHE[platform] = days;
  return days;
}

