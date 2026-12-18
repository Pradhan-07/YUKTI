import type { ReactNode } from 'react';
import type { SurfaceColor } from '../types';

interface PhotoCardProps {
  src: string;
  alt: string;
  surface?: SurfaceColor;
  variant?: 'illustration' | 'portrait';
  aspect?: '4/3' | '4/5' | '16/9';
  rounded?: 'top' | 'all' | 'hero';
  overlay?: ReactNode;
  className?: string;
}

const SURFACE_BG: Record<SurfaceColor, string> = {
  sky: 'surface-sky',
  royal: 'surface-royal',
  black: 'surface-black',
  'soft-cloud': 'surface-soft-cloud',
};

export function PhotoCard({
  src,
  alt,
  surface = 'sky',
  variant = 'illustration',
  aspect = '4/3',
  rounded = 'top',
  overlay,
  className = '',
}: PhotoCardProps) {
  const aspectClass =
    aspect === '4/5'
      ? 'aspect-[4/5]'
      : aspect === '16/9'
        ? 'aspect-[16/9]'
        : 'aspect-[4/3]';

  const radiusClass =
    rounded === 'hero'
      ? 'rounded-[40px]'
      : rounded === 'all'
        ? 'rounded-[16px]'
        : 'rounded-t-[16px]';

  const isDarkSurface = surface === 'royal' || surface === 'black';

  if (variant === 'portrait' && isDarkSurface) {
    return (
      <div
        className={`relative overflow-hidden ${aspectClass} ${radiusClass} ${SURFACE_BG[surface]} p-3 flex ${className}`}
      >
        <div className="w-full h-full rounded-[12px] overflow-hidden bg-[#f0f2f9] border-2 border-[#60cdff]">
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="w-full h-full object-cover object-top mix-blend-multiply contrast-105 brightness-105"
          />
        </div>
        {overlay}
      </div>
    );
  }

  const imgTreatment =
    variant === 'illustration'
      ? isDarkSurface
        ? 'invert brightness-110 contrast-125 mix-blend-screen'
        : 'mix-blend-multiply contrast-110'
      : 'mix-blend-multiply contrast-105 brightness-105 object-top';

  return (
    <div
      className={`relative overflow-hidden ${aspectClass} ${radiusClass} ${SURFACE_BG[surface]} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`w-full h-full object-cover ${imgTreatment}`}
      />

      {isDarkSurface && variant === 'illustration' && (
        <span
          className="absolute bottom-3 right-3 w-2.5 h-2.5 rounded-full bg-[#60cdff]"
          aria-hidden="true"
        />
      )}

      {overlay}
    </div>
  );
}
