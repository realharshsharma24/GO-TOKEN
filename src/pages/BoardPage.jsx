import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, LayoutGrid, Maximize2, Minimize2, Square } from 'lucide-react';
import { useQueue } from '../hooks/useQueue';
import { BrandLogo } from '../components/BrandLogo';
import { QueueDisplay } from '../components/QueueDisplay';
import { LiveQueueIndicator } from '../components/LiveQueueIndicator';

export function BoardPage() {
  const { services, getQueue, getMetrics } = useQueue();
  const [searchParams] = useSearchParams();
  const paramService = searchParams.get('service');

  const [selectedServiceId, setSelectedServiceId] = useState(() =>
    paramService && services.some((s) => s.id === paramService)
      ? paramService
      : services.find((s) => s.id === 'accounts')?.id || services[0]?.id
  );
  const [viewMode, setViewMode] = useState('single'); // 'single' | 'all'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked by browser policy
    }
  };

  const focusService =
    services.find((s) => s.id === selectedServiceId) || services[0];
  const focusQueue = focusService ? getQueue(focusService.id) : null;
  const focusMetrics = focusService ? getMetrics(focusService.id) : null;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-4 py-6 sm:px-8 sm:py-8">
        {/* Top Control Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              aria-label="Back to GoToken home"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
            <BrandLogo dark size="md" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewMode === 'single' && (
              <label className="sr-only" htmlFor="board-service-select">
                Select counter to display
              </label>
            )}
            {viewMode === 'single' && (
              <select
                id="board-service-select"
                value={selectedServiceId || ''}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 focus:border-blue-500 focus:outline-none"
              >
                {services.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.name} ({svc.deskLabel})
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() =>
                setViewMode((m) => (m === 'single' ? 'all' : 'single'))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              {viewMode === 'single' ? (
                <>
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  All Counters
                </>
              ) : (
                <>
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  Single Focus
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? 'Exit' : 'Fullscreen'}
              </span>
            </button>

            <span className="ml-1 font-mono text-sm font-semibold text-slate-400 tabular-nums">
              {clock}
            </span>
          </div>
        </header>

        {/* Main Board Content */}
        <main className="my-auto py-8">
          {viewMode === 'single' && focusService && focusQueue && focusMetrics ? (
            <div className="mx-auto max-w-4xl">
              <QueueDisplay
                service={focusService}
                queue={focusQueue}
                metrics={focusMetrics}
              />
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => {
                const q = getQueue(svc.id);
                const m = getMetrics(svc.id);
                if (!q) return null;
                return (
                  <div
                    key={svc.id}
                    className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/90 p-6"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                          {svc.deskLabel}
                        </p>
                        <h2 className="mt-1 text-xl font-bold text-white">
                          {svc.name}
                        </h2>
                      </div>
                      <LiveQueueIndicator status={q.status} dark compact />
                    </div>

                    <div className="my-6 rounded-2xl border border-slate-800 bg-slate-950/80 py-5 text-center">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-400">
                        Now Serving
                      </span>
                      <p
                        key={`${m.currentToken?.id || 'none'}-${m.currentToken?.recalledAt || ''}`}
                        className="animate-token-pop mt-1 font-mono text-5xl font-extrabold text-white tabular-nums"
                      >
                        {m.currentToken ? m.currentToken.number : '—'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800 pt-4 text-xs">
                      <span className="font-medium uppercase tracking-wider text-slate-400">
                        Next
                      </span>
                      <div className="flex gap-2">
                        {m.waitingTokens.slice(0, 3).length > 0 ? (
                          m.waitingTokens.slice(0, 3).map((t) => (
                            <span
                              key={t.id}
                              className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-sm font-bold text-slate-200"
                            >
                              {t.number}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500">Empty</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900 pt-4 text-xs text-slate-500">
          <span>GoToken Public Queue Display</span>
          <span>Updates automatically as counters call tokens</span>
        </footer>
      </div>
    </div>
  );
}
