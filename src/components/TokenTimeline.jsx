import React, { useState } from 'react';
import { Clock, RotateCcw, SkipForward, Users } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { EmptyState } from './EmptyState';
import { formatClockTime, formatRelativeTime } from '../utils/formatters';

export function TokenTimeline({
  metrics,
  queueStatus,
  onSkipWaiting,
  onRecallSkipped,
}) {
  const [tab, setTab] = useState('waiting');
  const { waitingTokens, skippedTokens, servedTokens, cancelledTokens } = metrics;

  const historyTokens = [...servedTokens, ...skippedTokens, ...cancelledTokens].sort(
    (a, b) => (b.completedAt || b.createdAt) - (a.completedAt || a.createdAt)
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Queue tokens">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'waiting'}
            onClick={() => setTab('waiting')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'waiting'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Waiting ({waitingTokens.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'skipped'}
            onClick={() => setTab('skipped')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'skipped'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Skipped ({skippedTokens.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'history'}
            onClick={() => setTab('history')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'history'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Log ({historyTokens.length})
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {tab === 'waiting' && (
          <>
            {waitingTokens.length === 0 ? (
              <EmptyState
                compact
                icon={Users}
                title="No visitors waiting"
                description="New tokens taken by visitors will appear here in arrival order."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {waitingTokens.map((token, idx) => (
                  <li
                    key={token.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600 tabular-nums">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-base font-bold text-slate-900">
                            {token.number}
                          </span>
                          {idx === 0 && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              Next up
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          Joined {formatRelativeTime(token.createdAt)} ({formatClockTime(token.createdAt)})
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSkipWaiting(token.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800"
                    >
                      <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                      Skip
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === 'skipped' && (
          <>
            {skippedTokens.length === 0 ? (
              <EmptyState
                compact
                icon={SkipForward}
                title="No skipped tokens"
                description="Tokens that didn't arrive when called appear here for quick recall."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {skippedTokens.map((token) => (
                  <li
                    key={token.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-bold text-slate-900">
                          {token.number}
                        </span>
                        <StatusBadge status="skipped" />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Skipped {formatRelativeTime(token.completedAt)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={queueStatus !== 'active'}
                      onClick={() => onRecallSkipped(token.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Recall to Counter
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === 'history' && (
          <>
            {historyTokens.length === 0 ? (
              <EmptyState
                compact
                icon={Clock}
                title="No activity yet"
                description="Served, skipped, and cancelled tokens will be logged here."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {historyTokens.slice(0, 15).map((token) => (
                  <li
                    key={token.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {token.number}
                      </span>
                      <StatusBadge status={token.status} />
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {formatClockTime(token.completedAt || token.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
