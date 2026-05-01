import React from 'react';

const Skeleton = ({ className = '', variant = 'rect' }) => {
  const baseClass = 'animate-pulse bg-slate-200/80 rounded-lg';

  if (variant === 'circle') {
    return <div className={`${baseClass} rounded-full ${className}`} />;
  }

  return <div className={`${baseClass} ${className}`} />;
};

// ── Preset Skeletons ──────────────────────────────────────────────

export const MetricCardSkeleton = () => (
  <div className="glass-card p-6 flex flex-col border border-white/80 shadow-sm !rounded-2xl">
    <div className="flex justify-between items-start mb-6">
      <Skeleton className="h-10 w-20" />
      <Skeleton className="h-6 w-14 rounded-md" />
    </div>
    <div className="mt-auto flex items-center gap-2">
      <Skeleton className="h-4 w-24" />
    </div>
  </div>
);

export const TableRowSkeleton = ({ cols = 5 }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-6 py-4">
        <Skeleton className={`h-4 ${i === 0 ? 'w-32' : 'w-20'}`} />
      </td>
    ))}
  </tr>
);

export const CardSkeleton = () => (
  <div className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm flex flex-col gap-4">
    <div className="flex items-center gap-3">
      <Skeleton variant="circle" className="w-12 h-12" />
      <div className="flex flex-col gap-2 flex-1">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-3/4" />
    <div className="flex gap-2 mt-2">
      <Skeleton className="h-8 flex-1 rounded-lg" />
      <Skeleton className="h-8 w-10 rounded-lg" />
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="glass-card p-6 !rounded-2xl border border-white/80 shadow-sm flex flex-col gap-4">
    <div className="flex justify-between items-start">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-56" />
      </div>
      <Skeleton className="h-8 w-24 rounded-full" />
    </div>
    <Skeleton className="h-56 w-full rounded-xl" />
  </div>
);

export const KanbanCardSkeleton = () => (
  <div className="glass-card p-4 !rounded-xl border border-white/80 shadow-sm flex flex-col gap-3">
    <div className="flex justify-between">
      <Skeleton className="h-5 w-16 rounded" />
      <Skeleton className="h-3 w-12" />
    </div>
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-3 w-32" />
    <div className="flex justify-between pt-2 border-t border-slate-100">
      <Skeleton className="h-6 w-16" />
      <Skeleton className="h-6 w-12" />
    </div>
  </div>
);

export default Skeleton;
