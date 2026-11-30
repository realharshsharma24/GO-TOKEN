import React from 'react';
import { BellRing, CheckCircle2, Clock, SkipForward, XCircle } from 'lucide-react';
import { LiveQueueIndicator } from './LiveQueueIndicator';
import { QueueProgress } from './QueueProgress';
import { StatusBadge } from './StatusBadge';
import { formatClockTime, formatWaitTime } from '../utils/formatters';

export function TokenCard({ details, onCancel, onDismiss, onGetNew }) {
  if (!details) return null;

  const {
    token,
    service,
    queue,
    currentToken,
    peopleAhead,
    estimatedWaitMinutes,
    isMyTurn,
  } = details;

  const isWaiting = token.status === 'waiting';
  const isServed = token.status === 'served';
  const isSkipped = token.status === 'skipped';
  const isCancelled = token.status === 'cancelled';

  return (
    <div
      key={`${token.id}-${token.status}-${token.recalledAt || ''}`}
      className={`animate-token-pop overflow-hidden rounded-3xl border bg-white shadow-sm transition-all ${
        isMyTurn
          ? 'border-emerald-400 ring-4 ring-emerald-500/15'
          : 'border-slate-200'
      }`}
    >
      {/* Top Status Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-6 py-4 ${
          isMyTurn
            ? 'border-emerald-200 bg-emerald-50/80'
            : isSkipped
              ? 'border-amber-200 bg-amber-50/70'
              : isCancelled
                ? 'border-rose-200 bg-rose-50/70'
                : 'border-slate-100 bg-slate-50/70'
        }`}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {service.name} · {service.deskLabel}
          </p>
          <div className="mt-1">
            <LiveQueueIndicator status={queue.status} compact />
          </div>
        </div>
        <StatusBadge status={token.status} size="md" />
      </div>

      {/* Turn / Outcome Banner */}
      {isMyTurn && (
        <div
          className="flex items-center gap-3 bg-emerald-600 px-6 py-3.5 text-white"
          role="alert"
        >
          <BellRing className="h-5 w-5 shrink-0 animate-bounce" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold">It&apos;s your turn now!</p>
            <p className="text-emerald-100">
              Please proceed to {service.name} ({service.deskLabel}).
            </p>
          </div>
        </div>
      )}

      {isServed && (
        <div className="flex items-center gap-3 bg-slate-900 px-6 py-3.5 text-white">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold">Token completed</p>
            <p className="text-slate-300">
              Served at {formatClockTime(token.completedAt)}. Thank you for using GoToken.
            </p>
          </div>
        </div>
      )}

      {isSkipped && (
        <div className="flex items-center gap-3 bg-amber-600 px-6 py-3.5 text-white">
          <SkipForward className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold">Your token was skipped</p>
            <p className="text-amber-100">
              Check with the {service.deskLabel} operator to recall or take a new token.
            </p>
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="flex items-center gap-3 bg-rose-600 px-6 py-3.5 text-white">
          <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold">Token cancelled</p>
            <p className="text-rose-100">You left this queue at {formatClockTime(token.completedAt)}.</p>
          </div>
        </div>
      )}

      {/* Main Ticket Body */}
      <div className="px-6 py-7 sm:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Your Token
          </p>
          <p className="mt-2 font-mono text-6xl font-bold tracking-tight text-slate-900 sm:text-7xl tabular-nums">
            {token.number}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Issued at {formatClockTime(token.createdAt)}
          </p>
        </div>

        {/* Live Counter & Position Split */}
        <div className="mt-7 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50/70 py-4 text-center">
          <div className="px-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Now Serving
            </p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 sm:text-2xl tabular-nums">
              {currentToken ? currentToken.number : '—'}
            </p>
          </div>

          <div className="px-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Ahead
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl tabular-nums">
              {isMyTurn ? '0' : isWaiting ? peopleAhead : '—'}
            </p>
          </div>

          <div className="px-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Est. Wait
            </p>
            <p className="mt-1 inline-flex items-center justify-center gap-1 text-xl font-bold text-slate-900 sm:text-2xl tabular-nums">
              {isMyTurn ? (
                <span className="text-emerald-600">Now</span>
              ) : isWaiting ? (
                queue.status === 'paused' ? (
                  <span className="text-amber-600">Paused</span>
                ) : (
                  formatWaitTime(estimatedWaitMinutes)
                )
              ) : (
                '—'
              )}
            </p>
          </div>
        </div>

        {/* Transit Progress Visualizer */}
        {(isWaiting || isMyTurn || isServed) && (
          <div className="mt-7">
            <QueueProgress
              peopleAhead={peopleAhead}
              isServing={isMyTurn}
              isCompleted={isServed}
            />
          </div>
        )}

        {/* Helpful Wait Line */}
        {isWaiting && (
          <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-blue-50/70 px-4 py-2.5 text-sm font-medium text-blue-800">
            <Clock className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            {peopleAhead === 0 ? (
              <span>You&apos;re next in line — stay close to {service.deskLabel}.</span>
            ) : (
              <span>
                {peopleAhead} {peopleAhead === 1 ? 'person' : 'people'} ahead of you
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          {(isWaiting || isMyTurn) && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex w-full items-center justify-center rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 active:scale-[0.99]"
            >
              Cancel Token
            </button>
          )}

          {(isServed || isSkipped || isCancelled) && (
            <>
              <button
                type="button"
                onClick={onGetNew}
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99]"
              >
                Take Another Token
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Clear View
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
