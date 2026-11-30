import React from 'react';
import { LiveQueueIndicator } from './LiveQueueIndicator';

export function QueueDisplay({ service, queue, metrics }) {
  const { currentToken, waitingTokens } = metrics;
  const nextThree = waitingTokens.slice(0, 3);
  const pulseKey = `${currentToken?.id || 'none'}-${currentToken?.recalledAt || ''}`;

  return (
    <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-10 lg:p-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            {service.deskLabel}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            {service.name}
          </h2>
        </div>
        <LiveQueueIndicator status={queue.status} dark />
      </div>

      {/* Main NOW SERVING Display */}
      <div className="my-10 flex flex-col items-center justify-center text-center sm:my-14">
        <span className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-400 sm:text-sm">
          Now Serving
        </span>
        <div
          key={pulseKey}
          className="animate-token-pop animate-board-flash mt-4 rounded-3xl border border-slate-700/80 bg-slate-950/80 px-10 py-6 sm:px-16 sm:py-8"
        >
          <span className="font-mono text-7xl font-extrabold tracking-tight text-white tabular-nums sm:text-8xl lg:text-9xl">
            {currentToken ? currentToken.number : '—'}
          </span>
        </div>
        <p className="mt-5 text-sm text-slate-400">
          {queue.status === 'paused'
            ? 'Counter temporarily paused — please wait'
            : currentToken
              ? `Proceed to ${service.deskLabel}`
              : 'Counter ready — awaiting next visitor'}
        </p>
      </div>

      {/* NEXT Row */}
      <div className="border-t border-slate-800 pt-7">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
            Next in Queue
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            {nextThree.length > 0 ? (
              nextThree.map((token, idx) => (
                <div
                  key={token.id}
                  className={`rounded-xl border px-5 py-2.5 font-mono text-2xl font-bold tabular-nums sm:text-3xl ${
                    idx === 0
                      ? 'border-blue-500/40 bg-blue-500/10 text-blue-300'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  {token.number}
                </div>
              ))
            ) : (
              <span className="text-sm font-medium text-slate-500">
                No tokens waiting
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
