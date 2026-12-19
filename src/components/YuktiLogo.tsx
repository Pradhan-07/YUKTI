import { m, useReducedMotion } from 'framer-motion';

interface YuktiLogoProps {
  tone?: 'dark' | 'light' | 'sky' | 'royal';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function YuktiLogo({ tone = 'dark', size = 'md', showWordmark = true }: YuktiLogoProps) {
  const fg = tone === 'light' || tone === 'royal' ? 'text-[#ffffff]' : 'text-[#000000]';
  const tileBg =
    tone === 'light' || tone === 'royal'
      ? '#ffffff'
      : tone === 'sky'
        ? '#60cdff'
        : '#000000';
  const yStroke =
    tone === 'light' || tone === 'royal' || tone === 'sky' ? '#000000' : '#ffffff';
  const sunFill = tone === 'sky' ? '#ffffff' : '#60cdff';

  const dim = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const wordClass = size === 'sm' ? 'text-[17px]' : size === 'lg' ? 'text-[24px]' : 'text-[20px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${fg}`}>
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill={tileBg} />
        <circle cx="32" cy="19" r="5.5" fill={sunFill} />
        <path
          d="M18 16L32 34L46 16"
          stroke={yStroke}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M32 34V49" stroke={yStroke} strokeWidth="6.5" strokeLinecap="round" />
      </svg>
      {showWordmark && (
        <span
          className={`${wordClass} font-black tracking-normal leading-none`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Yukti IAS
        </span>
      )}
    </span>
  );
}

export function BrandSpinner({ size = 40, label = 'Loading' }: { size?: number; label?: string }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="inline-flex items-center gap-3" role="status" aria-label={label}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="#000000" />
        <m.circle
          cx="32"
          cy="19"
          r="5.5"
          fill="#60cdff"
          animate={shouldReduceMotion ? undefined : { scale: [1, 1.35, 1], opacity: [1, 0.7, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '32px 19px' }}
        />
        <path
          d="M18 16L32 34L46 16"
          stroke="#ffffff"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M32 34V49" stroke="#ffffff" strokeWidth="6.5" strokeLinecap="round" />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
