import React from 'react';

export const Skeleton: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className = '', style }) => {
  return (
    <div
      className={`animate-pulse bg-white/5 border border-white/5 ${className}`}
      style={style}
    />
  );
};

export const TelemetrySkeletonCard: React.FC<{
  title?: string;
  accentColor?: 'emerald' | 'blue' | 'amber' | 'cyan';
}> = ({ accentColor = 'cyan' }) => {
  const borderAccents = {
    emerald: 'border-emerald-500/20 shadow-emerald-500/5',
    blue: 'border-blue-500/20 shadow-blue-500/5',
    amber: 'border-amber-500/20 shadow-amber-500/5',
    cyan: 'border-cyan-500/20 shadow-cyan-500/5',
  };

  return (
    <div className={`p-6 sm:p-8 glass-card rounded-2xl relative overflow-hidden border ${borderAccents[accentColor]} space-y-6 shadow-2xl`}>
      {/* Header Skeleton */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-xl" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-36 rounded-md" />
            <Skeleton className="h-3 w-24 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-6 w-28 rounded-full" />
      </div>

      {/* Grid Stats Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-4 bg-zinc-950/40 border border-white/5 rounded-xl space-y-2">
            <Skeleton className="h-3 w-16 rounded-md" />
            <Skeleton className="h-7 w-20 rounded-md" />
          </div>
        ))}
      </div>

      {/* Main Graph/Heatmap Skeleton */}
      <div className="p-4 bg-zinc-950/40 border border-white/5 rounded-xl space-y-3">
        <div className="flex justify-between items-center">
          <Skeleton className="h-3 w-28 rounded-md" />
          <Skeleton className="h-3 w-16 rounded-md" />
        </div>
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>
    </div>
  );
};
