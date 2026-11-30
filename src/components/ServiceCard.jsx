import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Cpu,
  FileCheck,
  Layers,
  LifeBuoy,
  Users,
  Wallet,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { formatWaitTime } from '../utils/formatters';

const ICON_MAP = {
  'life-buoy': LifeBuoy,
  wallet: Wallet,
  'file-check': FileCheck,
  'book-open': BookOpen,
  cpu: Cpu,
  layers: Layers,
};

export function ServiceCard({
  service,
  queue,
  metrics,
  selected = false,
  onSelect,
}) {
  const Icon = ICON_MAP[service.icon] || Layers;
  const isUnavailable = queue?.status === 'paused' || queue?.status === 'closed';

  return (
    <button
      type="button"
      onClick={() => onSelect(service.id)}
      aria-pressed={selected}
      className={`group relative flex w-full flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-150 ${
        selected
          ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20 shadow-sm'
          : isUnavailable
            ? 'border-slate-200 bg-slate-50/80 opacity-85 hover:border-slate-300'
            : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-md'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                selected
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-900">
                  {service.name}
                </h3>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                  {service.prefix}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500">
                {service.deskLabel || 'Service Counter'}
              </p>
            </div>
          </div>
          <StatusBadge status={queue?.status || 'active'} />
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {service.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
        <div className="flex items-center gap-4 text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
            <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {metrics.waitingCount} waiting
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {isUnavailable
              ? queue?.status === 'paused'
                ? 'On hold'
                : 'Closed'
              : metrics.waitingCount === 0 && !metrics.currentToken
                ? 'No wait'
                : formatWaitTime(metrics.estimatedWaitForNewToken)}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1 font-semibold transition-transform ${
            isUnavailable
              ? 'text-slate-400'
              : 'text-blue-600 group-hover:translate-x-0.5'
          }`}
        >
          {isUnavailable ? 'Unavailable' : 'Select'}
          {!isUnavailable && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
        </span>
      </div>
    </button>
  );
}
