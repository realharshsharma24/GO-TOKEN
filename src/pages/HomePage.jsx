import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Monitor,
  SlidersHorizontal,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { useQueue } from '../hooks/useQueue';
import { LiveQueueIndicator } from '../components/LiveQueueIndicator';
import { QueueProgress } from '../components/QueueProgress';
import { formatTokenNumber, formatWaitTime } from '../utils/formatters';

export function HomePage() {
  const { services, getQueue, getMetrics, visitorDetails } = useQueue();
  const [previewServiceId, setPreviewServiceId] = useState(
    () => services.find((s) => s.id === 'accounts')?.id || services[0]?.id
  );

  const previewService =
    services.find((s) => s.id === previewServiceId) || services[0];
  const previewQueue = previewService ? getQueue(previewService.id) : null;
  const previewMetrics = previewService ? getMetrics(previewService.id) : null;

  const hasActiveVisitor =
    visitorDetails &&
    (visitorDetails.token.status === 'waiting' ||
      visitorDetails.token.status === 'serving');

  const previewPositionNumber = previewQueue
    ? formatTokenNumber(previewService.prefix, previewQueue.nextNumber)
    : 'A-31';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Hero Section */}
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Live Digital Queue System
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Skip the waiting.
            <span className="block text-blue-600">Know your turn.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            GoToken turns physical queues into simple, live digital experiences
            for campus offices, clinics, labs, and service counters.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/token"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99]"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              Get a Token
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/operator"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 active:scale-[0.99]"
            >
              <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Operator Dashboard
            </Link>
          </div>

          {hasActiveVisitor && (
            <div className="mt-5 inline-flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm">
              <span className="font-medium text-emerald-900">
                Active token:{' '}
                <strong className="font-mono">{visitorDetails.token.number}</strong> (
                {visitorDetails.service.name})
              </span>
              <Link
                to="/queue"
                className="font-semibold text-emerald-700 underline decoration-emerald-400 underline-offset-2 hover:text-emerald-900"
              >
                Track live
              </Link>
            </div>
          )}

          {/* Quick links row */}
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200/80 pt-6 text-xs font-medium text-slate-500">
            <Link
              to="/board"
              className="inline-flex items-center gap-1.5 text-slate-700 transition hover:text-blue-600"
            >
              <Monitor className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Open TV Queue Board
            </Link>
            <span className="hidden text-slate-300 sm:inline">|</span>
            <span>Works offline via local browser state</span>
            <span className="hidden text-slate-300 sm:inline">|</span>
            <span>Cross-tab live sync enabled</span>
          </div>
        </div>

        {/* Live Queue Preview Card */}
        <div className="lg:col-span-5">
          {previewService && previewQueue && previewMetrics && (
            <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 p-6 text-white shadow-2xl sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Live Queue Preview
                </span>
                <LiveQueueIndicator status={previewQueue.status} dark compact />
              </div>

              {/* Service Pills */}
              <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
                {services.slice(0, 4).map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setPreviewServiceId(svc.id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      svc.id === previewService.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {svc.name}
                  </button>
                ))}
              </div>

              {/* Currently Serving Block */}
              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-5 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Currently Serving · {previewService.name}
                </p>
                <p className="mt-2 font-mono text-5xl font-extrabold tracking-tight text-white tabular-nums">
                  {previewMetrics.currentToken
                    ? previewMetrics.currentToken.number
                    : 'Ready'}
                </p>
              </div>

              {/* Next Spot & Estimate */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-800 bg-slate-800/50 p-4">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Next Token
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-blue-300 tabular-nums">
                    {previewPositionNumber}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-800/50 p-4">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Estimated Wait
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-300 tabular-nums">
                    {previewQueue.status === 'paused'
                      ? 'Paused'
                      : previewMetrics.waitingCount === 0 && !previewMetrics.currentToken
                        ? 'No wait'
                        : formatWaitTime(previewMetrics.estimatedWaitForNewToken)}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <QueueProgress
                  peopleAhead={previewMetrics.waitingCount}
                  dark
                />
              </div>

              <Link
                to={`/token?service=${previewService.id}`}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
              >
                Join {previewService.name} Queue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* How It Works Strip */}
      <section className="mt-16 border-t border-slate-200 pt-12" aria-labelledby="how-it-works">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="how-it-works"
            className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
          >
            Built for both sides of the counter
          </h2>
          <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            Try opening Operator &amp; TV Board in a second tab
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 font-mono text-xs font-bold text-blue-700">
              01
            </span>
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              Visitor Flow
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Pick a counter, confirm the live wait time, and get an instant digital token with position tracking.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 font-mono text-xs font-bold text-emerald-700">
              02
            </span>
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              Operator Desk
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Call next tokens in one click, recall or skip visitors, pause counters, and monitor live throughput.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-bold text-slate-800">
              03
            </span>
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              TV Queue Display
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Put the high-contrast display board on any monitor so visitors see what&apos;s serving from across the room.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
