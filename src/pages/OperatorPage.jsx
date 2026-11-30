import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DatabaseBackup,
  Monitor,
  Plus,
  X,
} from 'lucide-react';
import { useQueue } from '../hooks/useQueue';
import { StatusBadge } from '../components/StatusBadge';
import { LiveQueueIndicator } from '../components/LiveQueueIndicator';
import { QueueStats } from '../components/QueueStats';
import { OperatorControls } from '../components/OperatorControls';
import { TokenTimeline } from '../components/TokenTimeline';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { formatClockTime } from '../utils/formatters';

export function OperatorPage() {
  const { state, services, getQueue, getMetrics, actions } = useQueue();

  const activeServiceId =
    services.some((s) => s.id === state.activeOperatorServiceId)
      ? state.activeOperatorServiceId
      : services[0]?.id;

  const activeService = services.find((s) => s.id === activeServiceId) || null;
  const activeQueue = activeService ? getQueue(activeService.id) : null;
  const activeMetrics = activeService ? getMetrics(activeService.id) : null;

  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [resetDemoModalOpen, setResetDemoModalOpen] = useState(false);
  const [createQueueOpen, setCreateQueueOpen] = useState(false);
  const [newQueueForm, setNewQueueForm] = useState({
    name: '',
    prefix: '',
    deskLabel: '',
    avgServiceMinutes: '4',
    description: '',
  });

  const handleCreateService = (e) => {
    e.preventDefault();
    const res = actions.createService(newQueueForm);
    if (res.ok) {
      setNewQueueForm({
        name: '',
        prefix: '',
        deskLabel: '',
        avgServiceMinutes: '4',
        description: '',
      });
      setCreateQueueOpen(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      {/* Operator Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
            Operator Console
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Queue Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCreateQueueOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-600"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Open Queue
          </button>

          <Link
            to={activeService ? `/board?service=${activeService.id}` : '/board'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Monitor className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            TV Display
          </Link>

          <button
            type="button"
            onClick={() => setResetDemoModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <DatabaseBackup className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            Reset Demo
          </button>
        </div>
      </div>

      {/* Create / Open New Queue Panel */}
      {createQueueOpen && (
        <form
          onSubmit={handleCreateService}
          className="mt-6 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Create &amp; Open New Queue
              </h2>
              <p className="text-xs text-slate-500">
                Add a new counter or service desk. It becomes available immediately to visitors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateQueueOpen(false)}
              aria-label="Close new queue form"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="svc-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Service Name *
              </label>
              <input
                id="svc-name"
                type="text"
                required
                placeholder="e.g. Scholarship Cell"
                value={newQueueForm.name}
                onChange={(e) =>
                  setNewQueueForm((f) => ({ ...f, name: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="svc-prefix"
                className="block text-xs font-semibold text-slate-700"
              >
                Token Prefix *
              </label>
              <input
                id="svc-prefix"
                type="text"
                required
                maxLength={3}
                placeholder="e.g. S"
                value={newQueueForm.prefix}
                onChange={(e) =>
                  setNewQueueForm((f) => ({
                    ...f,
                    prefix: e.target.value.toUpperCase(),
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="svc-desk"
                className="block text-xs font-semibold text-slate-700"
              >
                Counter / Desk Label
              </label>
              <input
                id="svc-desk"
                type="text"
                placeholder="e.g. Window 06"
                value={newQueueForm.deskLabel}
                onChange={(e) =>
                  setNewQueueForm((f) => ({ ...f, deskLabel: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="svc-time"
                className="block text-xs font-semibold text-slate-700"
              >
                Avg Service Time (min)
              </label>
              <input
                id="svc-time"
                type="number"
                min={1}
                max={60}
                value={newQueueForm.avgServiceMinutes}
                onChange={(e) =>
                  setNewQueueForm((f) => ({
                    ...f,
                    avgServiceMinutes: e.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor="svc-desc"
                className="block text-xs font-semibold text-slate-700"
              >
                Description
              </label>
              <input
                id="svc-desc"
                type="text"
                placeholder="Brief summary of services handled at this counter"
                value={newQueueForm.description}
                onChange={(e) =>
                  setNewQueueForm((f) => ({ ...f, description: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Create &amp; Open Queue
            </button>
          </div>
        </form>
      )}

      {/* Service / Counter Selector Strip */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Select active service counter">
        {services.map((svc) => {
          const q = getQueue(svc.id);
          const m = getMetrics(svc.id);
          const isSelected = svc.id === activeServiceId;
          const isPaused = q?.status === 'paused';

          return (
            <button
              key={svc.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => actions.selectOperatorService(svc.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                isSelected
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isPaused ? 'bg-amber-400' : 'bg-emerald-500'
                }`}
                aria-hidden="true"
              />
              <span className="font-semibold">{svc.name}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                  isSelected
                    ? 'bg-white/15 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {m.waitingCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Workspace */}
      {activeService && activeQueue && activeMetrics ? (
        <div className="mt-6 space-y-6">
          {/* Active Queue Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                {activeService.prefix}
              </span>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-slate-900">
                    {activeService.name}
                  </h2>
                  <StatusBadge status={activeQueue.status} />
                </div>
                <p className="text-xs text-slate-500">
                  {activeService.deskLabel} · Avg {activeService.avgServiceMinutes} min/visitor
                  {activeMetrics.currentToken?.calledAt &&
                    ` · Called ${formatClockTime(activeMetrics.currentToken.calledAt)}`}
                </p>
              </div>
            </div>

            <LiveQueueIndicator status={activeQueue.status} compact />
          </div>

          {/* Queue Overview Stats */}
          <QueueStats metrics={activeMetrics} />

          {/* Split Controls & Waiting List */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <OperatorControls
                queue={activeQueue}
                metrics={activeMetrics}
                onCallNext={() => actions.callNext(activeService.id)}
                onComplete={() => actions.completeCurrent(activeService.id)}
                onSkip={() => actions.skipCurrent(activeService.id)}
                onRecall={() => actions.recall(activeService.id)}
                onTogglePause={() => actions.togglePauseQueue(activeService.id)}
                onClearQueue={() => setClearModalOpen(true)}
              />

              {/* Currently Serving Highlight Card */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Active Desk Display
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {activeService.deskLabel}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="font-mono text-4xl font-extrabold tracking-tight tabular-nums">
                    {activeMetrics.currentToken
                      ? activeMetrics.currentToken.number
                      : '—'}
                  </span>
                  <span className="text-xs font-medium text-emerald-400">
                    {activeMetrics.currentToken
                      ? activeMetrics.currentToken.recalledAt
                        ? 'Recalled'
                        : 'At counter'
                      : 'Idle'}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <TokenTimeline
                metrics={activeMetrics}
                queueStatus={activeQueue.status}
                onSkipWaiting={(tokenId) =>
                  actions.skipWaiting(activeService.id, tokenId)
                }
                onRecallSkipped={(tokenId) =>
                  actions.recall(activeService.id, tokenId)
                }
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="No active queue selected"
            description="Create a queue to begin managing tokens."
          />
        </div>
      )}

      <ConfirmDialog
        open={clearModalOpen}
        variant="danger"
        title={`Reset ${activeService?.name || ''} queue?`}
        description="This will remove all waiting, serving, and logged tokens for this counter and restart numbering at 01."
        confirmLabel="Reset Queue"
        cancelLabel="Cancel"
        onConfirm={() => {
          if (activeService) actions.clearServiceQueue(activeService.id);
          setClearModalOpen(false);
        }}
        onCancel={() => setClearModalOpen(false)}
      />

      <ConfirmDialog
        open={resetDemoModalOpen}
        variant="danger"
        title="Restore sample demo data?"
        description="This replaces all current queues, tokens, and custom counters with GoToken's initial sample state."
        confirmLabel="Restore Demo Data"
        cancelLabel="Keep Current Data"
        onConfirm={() => {
          actions.resetDemoData();
          setResetDemoModalOpen(false);
        }}
        onCancel={() => setResetDemoModalOpen(false)}
      />
    </div>
  );
}
