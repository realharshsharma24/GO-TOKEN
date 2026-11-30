import React from 'react';

export function LiveQueueIndicator({ status = 'active', dark = false, compact = false }) {
  const isPaused = status === 'paused';
  const isClosed = status === 'closed';

  const label = isClosed
    ? 'Counter closed'
    : isPaused
      ? 'Queue paused'
      : 'Queue moving';

  const dotColor = isClosed
    ? 'bg-slate-400'
    : isPaused
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const textColor = dark
    ? isClosed
      ? 'text-slate-400'
      : isPaused
        ? 'text-amber-300'
        : 'text-emerald-300'
    : isClosed
      ? 'text-slate-600'
      : isPaused
        ? 'text-amber-700'
        : 'text-emerald-700';

  return (
    <div
      className={`inline-flex items-center gap-2 ${
        compact ? 'text-xs' : 'text-sm'
      } font-medium ${textColor}`}
      role="status"
      aria-live="polite"
    >
      <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
        {status === 'active' && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        )}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dotColor}`} />
      </span>
      <span>{label}</span>
    </div>
  );
}
