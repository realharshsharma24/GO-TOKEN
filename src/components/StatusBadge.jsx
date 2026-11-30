import React from 'react';

const STATUS_STYLES = {
  active: {
    label: 'Active',
    classes: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
  paused: {
    label: 'Paused',
    classes: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  closed: {
    label: 'Closed',
    classes: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20',
    dot: 'bg-slate-400',
  },
  waiting: {
    label: 'Waiting',
    classes: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    dot: 'bg-blue-500',
  },
  serving: {
    label: 'Serving Now',
    classes: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
  served: {
    label: 'Served',
    classes: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
    dot: 'bg-slate-500',
  },
  skipped: {
    label: 'Skipped',
    classes: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    dot: 'bg-rose-500',
  },
};

export function StatusBadge({ status, labelOverride, size = 'sm' }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.active;
  const sizeClasses =
    size === 'md' ? 'px-3 py-1 text-xs font-semibold' : 'px-2.5 py-0.5 text-xs font-medium';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${sizeClasses} ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden="true" />
      {labelOverride || config.label}
    </span>
  );
}
