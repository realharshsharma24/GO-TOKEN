import React from 'react';
import {
  ArrowRight,
  Check,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Trash2,
} from 'lucide-react';

export function OperatorControls({
  queue,
  metrics,
  onCallNext,
  onComplete,
  onSkip,
  onRecall,
  onTogglePause,
  onClearQueue,
}) {
  const isPaused = queue.status === 'paused';
  const isClosed = queue.status === 'closed';
  const hasCurrent = Boolean(metrics.currentToken);
  const hasWaiting = metrics.waitingCount > 0;
  const hasSkipped = metrics.skippedTokens.length > 0;

  const canCallNext = !isPaused && !isClosed && hasWaiting;
  const canComplete = hasCurrent;
  const canSkip = hasCurrent;
  const canRecall = !isPaused && !isClosed && (hasCurrent || hasSkipped);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Queue Control
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {isPaused
              ? 'Queue is paused. Resume to call the next waiting visitor.'
              : hasWaiting
                ? `Next up: ${metrics.waitingTokens[0].number}`
                : 'No waiting tokens right now.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onTogglePause}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            isPaused
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
          }`}
        >
          {isPaused ? (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Resume Queue
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              Pause Queue
            </>
          )}
        </button>
      </div>

      {/* Primary Action */}
      <button
        type="button"
        onClick={onCallNext}
        disabled={!canCallNext}
        className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-slate-900 px-6 py-4 text-base font-bold tracking-wide text-white shadow-sm transition hover:bg-blue-600 active:scale-[0.995] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
      >
        <span>CALL NEXT</span>
        {hasWaiting && !isPaused && (
          <span className="rounded-lg bg-white/15 px-2.5 py-0.5 font-mono text-sm">
            {metrics.waitingTokens[0].number}
          </span>
        )}
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Secondary Controls */}
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={onComplete}
          disabled={!canComplete}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          Complete
        </button>

        <button
          type="button"
          onClick={onRecall}
          disabled={!canRecall}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Recall
        </button>

        <button
          type="button"
          onClick={onSkip}
          disabled={!canSkip}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
          Skip
        </button>

        <button
          type="button"
          onClick={onClearQueue}
          disabled={queue.tokens.length === 0}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Reset Queue
        </button>
      </div>
    </div>
  );
}
