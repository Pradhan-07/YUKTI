import { m, useReducedMotion } from 'framer-motion';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../../lib/motion';

interface StatTileProps {
  label: string;
  value: string | number;
  sublabel?: string;
  tone?: 'white' | 'sky' | 'black' | 'royal';
  index?: number;
}

export function StatTile({ label, value, sublabel, tone = 'white', index = 0 }: StatTileProps) {
  const shouldReduceMotion = useReducedMotion();

  const styles =
    tone === 'royal'
      ? 'bg-[#002991] text-[#ffffff] border-[#002991]'
      : tone === 'black'
        ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
        : tone === 'sky'
          ? 'bg-[#60cdff] text-[#000000] border-[#000000]'
          : 'bg-[#ffffff] text-[#000000] border-[#cccccc]';

  const muted =
    tone === 'royal' || tone === 'black' ? 'text-[#f0f2f9]' : 'text-[#545d68]';

  return (
    <m.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.medium,
        delay: shouldReduceMotion ? 0 : index * 0.08,
        ease: MOTION_EASINGS.out,
      }}
      className={`rounded-[16px] border p-5 space-y-1.5 overflow-hidden ${styles}`}
    >
      <p className={`type-ui-small uppercase ${muted}`}>{label}</p>
      <p
        className="text-[26px] sm:text-[30px] leading-tight font-black tracking-normal truncate"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {value}
      </p>
      {sublabel && <p className={`type-caption ${muted}`}>{sublabel}</p>}
    </m.div>
  );
}
