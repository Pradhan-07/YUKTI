// Motion design tokens aligned with PayPal-derived surface rules
export const MOTION_DURATIONS = {
  fast: 0.15,
  normal: 0.25,
  medium: 0.4,
  slow: 0.6,
  reveal: 0.8,
} as const;

export const MOTION_EASINGS = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  spring: { type: 'spring' as const, stiffness: 260, damping: 24 },
} as const;

export const MOTION_STAGGER = {
  fast: 0.05,
  normal: 0.06,
  word: 0.09,
  heroLine: 0.1,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.15,
} as const;
