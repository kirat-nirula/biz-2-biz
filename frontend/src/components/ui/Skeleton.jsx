import React from 'react';

const Skeleton = ({ className = '', variant = 'rect' }) => {
  const baseClass = 'animate-pulse bg-brand-dark/8 rounded-lg';
  if (variant === 'circle') {
    return <div className={`${baseClass} rounded-full ${className}`} />;
  }
  return <div className={`${baseClass} ${className}`} />;
};

export const MetricCardSkeleton = () => (
  <div className="ledger-panel p-5 flex flex-col justify-between gap-4">
    <div className="flex justify-between items-start gap-3">
      <div className="flex flex-col gap-2.5 flex-1">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-7 w-28" />
      </div>
      <Skeleton className="size-10 rounded-xl shrink-0" />
    </div>
    <div className="pt-3 border-t border-brand-dark/6 flex items-center justify-between">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-3.5 w-24" />
    </div>
  </div>
);

export const TableRowSkeleton = ({ cols = 5 }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-5 py-4">
        <Skeleton className={`h-4 ${i === 0 ? 'w-28' : i === 1 ? 'w-40' : 'w-20'}`} />
      </td>
    ))}
  </tr>
);

export const CardSkeleton = () => (
  <div className="ledger-panel p-5 flex flex-col gap-4">
    <div className="flex items-center gap-3">
      <Skeleton variant="circle" className="size-12 shrink-0" />
      <div className="flex flex-col gap-2 flex-1">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-3/4" />
    <div className="flex gap-2 pt-2 border-t border-brand-dark/6">
      <Skeleton className="h-9 flex-1 rounded-xl" />
      <Skeleton className="h-9 flex-1 rounded-xl" />
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="ledger-panel p-6 flex flex-col gap-4">
    <div className="flex justify-between items-start">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-3.5 w-60" />
      </div>
      <Skeleton className="h-7 w-28 rounded-full" />
    </div>
    <Skeleton className="h-56 w-full rounded-xl" />
  </div>
);

export const KanbanCardSkeleton = () => (
  <div className="ledger-panel p-4 flex flex-col gap-3">
    <div className="flex justify-between">
      <Skeleton className="h-5 w-16 rounded-md" />
      <Skeleton className="h-3.5 w-14" />
    </div>
    <Skeleton className="h-4 w-32" />
    <Skeleton className="h-3.5 w-40" />
    <div className="flex justify-between pt-3 border-t border-brand-dark/6">
      <Skeleton className="h-7 w-20 rounded-lg" />
      <Skeleton className="h-7 w-14 rounded-lg" />
    </div>
  </div>
);

export default Skeleton;
