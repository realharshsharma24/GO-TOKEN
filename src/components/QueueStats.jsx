import React from 'react';
import { CheckCircle2, Clock, Radio, Users } from 'lucide-react';

export function QueueStats({ metrics }) {
  const { currentToken, waitingCount, servedCount, averageWaitMinutes } = metrics;

  const stats = [
    {
      label: 'Currently Serving',
      value: currentToken ? currentToken.number : 'None',
      mono: true,
      highlight: Boolean(currentToken),
      icon: Radio,
    },
    {
      label: 'Waiting',
      value: String(waitingCount),
      mono: true,
      icon: Users,
    },
    {
      label: 'Served Today',
      value: String(servedCount),
      mono: true,
      icon: CheckCircle2,
    },
    {
      label: 'Average Wait',
      value: `${averageWaitMinutes} min`,
      mono: false,
      icon: Clock,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className={`rounded-2xl border p-4 transition ${
              item.highlight
                ? 'border-emerald-200 bg-emerald-50/60'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">{item.label}</span>
              <Icon
                className={`h-4 w-4 ${
                  item.highlight ? 'text-emerald-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
            </div>
            <p
              className={`mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl ${
                item.mono ? 'font-mono' : ''
              }`}
            >
              {item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
