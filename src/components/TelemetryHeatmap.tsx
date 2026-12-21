import React, { useMemo } from 'react';

export interface HeatmapDay {
  date: string;
  count: number;
}

export interface TelemetryHeatmapProps {
  title: string;
  subtitle?: string;
  days: HeatmapDay[];
  platform?: string;
  accentColor?: string;
  peakCount?: number;
  activeDays?: number;
}

export const TelemetryHeatmap: React.FC<TelemetryHeatmapProps> = ({
  title,
  subtitle,
  days,
  peakCount,
  activeDays
}) => {
  const { weeks, totalCount, computedPeak, computedActive } = useMemo(() => {
    const dayMap = new Map<string, number>();
    let total = 0;
    let peak = 0;
    let active = 0;

    (days || []).forEach((d) => {
      if (!d || !d.date) return;
      const c = Number(d.count) || 0;
      dayMap.set(d.date.slice(0, 10), (dayMap.get(d.date.slice(0, 10)) || 0) + c);
    });

    dayMap.forEach((c) => {
      total += c;
      if (c > 0) active += 1;
      if (c > peak) peak = c;
    });

    const today = new Date();
    const totalWeeks = 32;
    const totalDays = totalWeeks * 7;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (totalDays - 1));

    const generatedWeeks: HeatmapDay[][] = [];
    let currentWeek: HeatmapDay[] = [];

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      currentWeek.push({
        date: key,
        count: dayMap.get(key) || 0
      });
      if (currentWeek.length === 7) {
        generatedWeeks.push(currentWeek);
        currentWeek = [];
      }
    }

    return {
      weeks: generatedWeeks,
      totalCount: total,
      computedPeak: peak,
      computedActive: active
    };
  }, [days]);

  const getCellStyle = (count: number) => {
    if (count <= 0) return 'bg-[#171511] border-[#35312a]/70';
    if (count === 1) return 'bg-[#ff4f2e]/30 border-[#ff4f2e]/40';
    if (count <= 3) return 'bg-[#ff4f2e]/55 border-[#ff4f2e]/65';
    if (count <= 6) return 'bg-[#ff4f2e]/80 border-[#ff4f2e]';
    return 'bg-[#ff6746] border-[#fffaf0]/60';
  };

  const finalActive = activeDays ?? computedActive;
  const finalPeak = peakCount ?? computedPeak;

  return (
    <div className="p-4 sm:p-6 rounded-2xl bg-[#161511] border border-[#35312a] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-sans text-[#f3eee5] font-semibold">
            {title}
          </h4>
          {subtitle && (
            <p className="text-xs font-sans text-[#bcb5a8] mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-sans text-[#bcb5a8] tabular-nums">
          <span>
            Events <strong className="text-[#f3eee5] font-semibold">{totalCount}</strong>
          </span>
          <span>
            Active <strong className="text-[#ff6746] font-semibold">{finalActive}d</strong>
          </span>
          {finalPeak > 0 && (
            <span>
              Peak <strong className="text-[#f3eee5] font-semibold">{finalPeak}/day</strong>
            </span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1 min-w-full">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1 flex-1">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count} events`}
                  className={`w-full aspect-square min-w-[9px] rounded-[3px] border ${getCellStyle(
                    day.count
                  )}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
