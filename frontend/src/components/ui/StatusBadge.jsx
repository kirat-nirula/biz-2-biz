import React from 'react';

const STATUS_STYLES = {
  // Orders
  delivered: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' },
  shipped: { bg: 'bg-sky-50 text-sky-800 border-sky-200', dot: 'bg-sky-500' },
  processing: { bg: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  pending: { bg: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-400' },
  cancelled: { bg: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  // RFQs
  accepted: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' },
  quoted: { bg: 'bg-sky-50 text-sky-800 border-sky-200', dot: 'bg-sky-500' },
  review: { bg: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  new: { bg: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-500' },
  rejected: { bg: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  // Products
  active: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' },
  'low stock': { bg: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  'out of stock': { bg: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  paused: { bg: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' },
  // Payments
  paid: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' },
  escrow: { bg: 'bg-teal-50 text-teal-800 border-teal-200', dot: 'bg-teal-500' },
};

const StatusBadge = ({ status, label, className = '' }) => {
  const key = String(status || '').toLowerCase().trim();
  const style = STATUS_STYLES[key] || {
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10.5px] font-semibold uppercase tracking-wider whitespace-nowrap ${style.bg} ${className}`}
    >
      <span className={`size-1.5 rounded-full shrink-0 ${style.dot}`} aria-hidden="true" />
      {label || status}
    </span>
  );
};

export default StatusBadge;
