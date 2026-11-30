import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, RefreshCw, Ticket } from 'lucide-react';
import { useQueue } from '../hooks/useQueue';
import { TokenCard } from '../components/TokenCard';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';

export function LiveQueuePage() {
  const { visitorDetails, services, getQueue, getMetrics, actions } = useQueue();
  const [cancelOpen, setCancelOpen] = useState(false);
  const navigate = useNavigate();

  const handleConfirmCancel = () => {
    if (!visitorDetails) return;
    actions.cancelToken(visitorDetails.token.id);
    setCancelOpen(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
            Live Tracker
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Your Queue Status
          </h1>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
          <RefreshCw className="h-3 w-3 text-emerald-600" aria-hidden="true" />
          Live local sync
        </span>
      </div>

      {visitorDetails ? (
        <>
          <TokenCard
            details={visitorDetails}
            onCancel={() => setCancelOpen(true)}
            onDismiss={actions.dismissToken}
            onGetNew={() => navigate('/token')}
          />

          {/* Upcoming Tokens Context */}
          {visitorDetails.token.status === 'waiting' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {visitorDetails.service.name} Lineup
                </h2>
                <span className="text-xs text-slate-500">
                  {visitorDetails.waitingTokens.length} waiting
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {visitorDetails.waitingTokens.slice(0, 8).map((t) => {
                  const isMine = t.id === visitorDetails.token.id;
                  return (
                    <span
                      key={t.id}
                      className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold ${
                        isMine
                          ? 'bg-blue-600 text-white ring-2 ring-blue-600/20'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {t.number}
                      {isMine ? ' (You)' : ''}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-8">
          <EmptyState
            icon={Ticket}
            title="No active token right now"
            description="Select a service to get a digital token and track your live position in the queue."
            action={
              <Link
                to="/token"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Get a Token
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {/* Quick Live Snapshot of All Counters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Current Counter Status
            </h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {services.map((svc) => {
                const q = getQueue(svc.id);
                const m = getMetrics(svc.id);
                return (
                  <li
                    key={svc.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {svc.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Serving{' '}
                        <span className="font-mono font-semibold text-slate-700">
                          {m.currentToken ? m.currentToken.number : '—'}
                        </span>{' '}
                        · {m.waitingCount} waiting
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <StatusBadge status={q?.status || 'active'} />
                      <Link
                        to={`/token?service=${svc.id}`}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Join
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={cancelOpen}
        variant="danger"
        title="Cancel your token?"
        description={
          visitorDetails
            ? `Are you sure you want to leave the ${visitorDetails.service.name} queue and release token ${visitorDetails.token.number}?`
            : ''
        }
        confirmLabel="Yes, Cancel Token"
        cancelLabel="Keep Token"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  );
}
