import React, { useId } from 'react';

const C = {
  saffron: '#F4A51C',
  maroon: '#5A171D',
  cream: '#FFF5DC',
};

export type LoaderProps = {
  size?: 'sm' | 'md' | 'lg' | number;
  label?: string;
  tone?: 'dark' | 'light';
  fullscreen?: boolean;
  overlay?: boolean;
  className?: string;
};

const SIZES = { sm: 20, md: 44, lg: 72 } as const;

export function Loader({
  size = 'md',
  label,
  tone = 'dark',
  fullscreen = false,
  overlay = false,
  className = '',
}: LoaderProps) {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const oilGradientId = `dkw-ld-oil-${id}`;
  const clipId = `dkw-ld-clip-${id}`;

  const px = typeof size === 'number' ? size : SIZES[size];
  const track = tone === 'dark' ? 'rgba(90,23,29,.14)' : 'rgba(255,245,220,.2)';
  const text = tone === 'dark' ? C.maroon : C.cream;

  const spinner = (
    <div
      role="status"
      aria-live="polite"
      className={`dkw-ld inline-flex flex-col items-center select-none ${className}`}
      style={{ gap: Math.max(8, px * 0.22) }}
    >
      <svg viewBox="0 0 48 48" width={px} height={px} aria-hidden="true" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={oilGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE07A" />
            <stop offset="100%" stopColor={C.saffron} />
          </linearGradient>
          <clipPath id={clipId}>
            <path d="M24 12 C24 12 15.5 22.5 15.5 28.5 a8.5 8.5 0 0 0 17 0 C32.5 22.5 24 12 24 12 Z" />
          </clipPath>
        </defs>

        {/* ring track */}
        <circle cx="24" cy="24" r="21" fill="none" stroke={track} strokeWidth="3" />

        {/* rotating saffron arc */}
        <g className="animate-spin" style={{ transformOrigin: '24px 24px' }}>
          <circle
            cx="24"
            cy="24"
            r="21"
            fill="none"
            stroke={C.saffron}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="34 98"
          />
        </g>

        {/* drop outline */}
        <path
          d="M24 12 C24 12 15.5 22.5 15.5 28.5 a8.5 8.5 0 0 0 17 0 C32.5 22.5 24 12 24 12 Z"
          fill={tone === 'dark' ? 'rgba(90,23,29,.08)' : 'rgba(255,245,220,.1)'}
        />
        <g clipPath={`url(#${clipId})`}>
          <rect x="10" y="12" width="28" height="26" fill={`url(#${oilGradientId})`} />
        </g>
      </svg>

      {label ? (
        <span
          style={{
            color: text,
            fontSize: px >= 44 ? 13 : 12,
            fontWeight: 600,
            letterSpacing: '0.04em',
            opacity: 0.9,
          }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FFF9ED]">
        {spinner}
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/75 backdrop-blur-[2px] rounded-inherit">
        {spinner}
      </div>
    );
  }

  return spinner;
}

export function SectionLoader({ label = 'Loading…', className = '' }: { label?: string; className?: string }) {
  return (
    <div className={`py-16 sm:py-24 flex items-center justify-center ${className}`}>
      <Loader size="md" label={label} />
    </div>
  );
}
