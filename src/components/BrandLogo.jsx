import React from 'react';

export function BrandLogo({ dark = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="36"
          height="36"
          rx="10"
          fill={dark ? '#1E293B' : '#0F172A'}
        />
        <path
          d="M9 12.5C9 10.567 10.567 9 12.5 9H21.5C22.6046 9 23.5 9.89543 23.5 11V14.5C22.1193 14.5 21 15.6193 21 17C21 18.3807 22.1193 19.5 23.5 19.5V23C23.5 24.1046 22.6046 25 21.5 25H12.5C10.567 25 9 23.433 9 21.5V12.5Z"
          fill="#2563EB"
        />
        <path
          d="M19 17H28M28 17L24.5 13.5M28 17L24.5 20.5"
          stroke="#10B981"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-bold tracking-tight ${textSize} ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        Go<span className="text-blue-600">Token</span>
      </span>
    </span>
  );
}
