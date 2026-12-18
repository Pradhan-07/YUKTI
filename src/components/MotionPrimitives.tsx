import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  AnimatePresence,
  m,
  useInView,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { MOTION_DURATIONS, MOTION_EASINGS, VIEWPORT_ONCE } from '../lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * Standard fade-up card/row reveal (translateY 32 -> 0 over 600ms).
 * Under reduced motion, collapses to a 150ms opacity fade.
 */
export function SubtleReveal({ children, className = '', delay = 0, immediate = false }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <m.div
        initial={{ opacity: 0 }}
        animate={immediate ? { opacity: 1 } : undefined}
        whileInView={immediate ? undefined : { opacity: 1 }}
        viewport={immediate ? undefined : VIEWPORT_ONCE}
        transition={{ duration: MOTION_DURATIONS.fast }}
        className={className}
      >
        {children}
      </m.div>
    );
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 32 }}
      animate={immediate ? { opacity: 1, y: 0 } : undefined}
      whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
      viewport={immediate ? undefined : VIEWPORT_ONCE}
      transition={{
        duration: MOTION_DURATIONS.slow,
        delay,
        ease: MOTION_EASINGS.out,
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

/**
 * Mask rise reveal for section headings and display lines.
 * Uses outer container ref for IntersectionObserver so translated child stays observed cleanly.
 */
export function MaskLineReveal({ children, className = '', delay = 0, immediate = false }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapperRef, VIEWPORT_ONCE);
  const active = immediate || inView;

  if (shouldReduceMotion) {
    return (
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: MOTION_DURATIONS.fast }}
        className={className}
      >
        {children}
      </m.div>
    );
  }

  return (
    <div ref={wrapperRef} className={`overflow-hidden ${className}`}>
      <m.div
        initial={{ y: '105%', opacity: 0.01 }}
        animate={active ? { y: '0%', opacity: 1 } : undefined}
        transition={{
          duration: MOTION_DURATIONS.slow,
          delay,
          ease: MOTION_EASINGS.out,
        }}
      >
        {children}
      </m.div>
    </div>
  );
}

/**
 * Sticky 3px ink reading/scroll progress bar at the top under the nav.
 */
export function TopScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  if (shouldReduceMotion) return null;

  return (
    <m.div
      aria-hidden="true"
      className="fixed top-[var(--nav-height)] left-0 right-0 h-[3px] bg-[#000000] origin-left z-30 pointer-events-none"
      style={{ scaleX: scrollYProgress }}
    />
  );
}

interface CountUpNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  formatIndian?: boolean;
  durationMs?: number;
  className?: string;
}

/**
 * Counts up once when scrolled into view over ~1.2s ease-out.
 */
export function CountUpNumber({
  value,
  prefix = '',
  suffix = '',
  formatIndian = true,
  durationMs = 1200,
  className = '',
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotion();
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    if (!inView || shouldReduceMotion) {
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedValue(Math.round(value * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, durationMs, shouldReduceMotion]);

  const displayValue = !inView || shouldReduceMotion ? value : animatedValue;

  const formatted = formatIndian
    ? displayValue.toLocaleString('en-IN')
    : String(displayValue);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Animated horizontal progress bar (0 -> percent on view).
 */
export function AnimatedProgressBar({
  percent,
  className = 'h-2 rounded-full bg-[#f0f2f9] overflow-hidden',
  barClassName = 'h-full bg-[#000000] rounded-full',
}: {
  percent: number;
  className?: string;
  barClassName?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const clamped = Math.max(4, Math.min(100, percent));

  return (
    <div className={className}>
      <m.div
        className={barClassName}
        initial={{ scaleX: shouldReduceMotion ? clamped / 100 : 0 }}
        whileInView={{ scaleX: clamped / 100 }}
        viewport={VIEWPORT_ONCE}
        transition={{
          duration: shouldReduceMotion ? 0 : MOTION_DURATIONS.slow,
          ease: MOTION_EASINGS.out,
        }}
        style={{ transformOrigin: 'left center', width: '100%' }}
      />
    </div>
  );
}

/**
 * Animated SVG circular progress ring (0 -> percent on mount/view).
 */
export function AnimatedProgressRing({
  percent,
  size = 56,
  strokeWidth = 5,
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#cccccc"
          strokeWidth={strokeWidth}
        />
        <m.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#000000"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeLinecap="round"
          initial={{ strokeDashoffset: shouldReduceMotion ? offset : circumference }}
          whileInView={{ strokeDashoffset: offset }}
          viewport={VIEWPORT_ONCE}
          transition={{
            duration: shouldReduceMotion ? 0 : MOTION_DURATIONS.reveal,
            ease: MOTION_EASINGS.out,
          }}
        />
      </svg>
      <span className="absolute type-caption font-bold text-[#000000]">{percent}%</span>
    </div>
  );
}

/**
 * Draws an SVG checkmark via stroke-dashoffset (used on coupons and payment success).
 */
export function CheckDrawIcon({
  size = 24,
  strokeColor = '#000000',
  strokeWidth = 2.5,
  duration = 0.6,
  className = '',
}: {
  size?: number;
  strokeColor?: string;
  strokeWidth?: number;
  duration?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <m.path
        d="M5 13l4 4L19 7"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: shouldReduceMotion ? 0 : duration,
          ease: MOTION_EASINGS.out,
        }}
      />
    </svg>
  );
}

/**
 * Gentle vertical float (6px, 4s loop) for empty-state illustrations.
 */
export function FloatingIllustration({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className={className}
    >
      {children}
    </m.div>
  );
}

/**
 * Smooth height collapse/expand wrapper (250ms) for FAQs and syllabus accordions.
 */
export function AnimatedAccordionContent({
  open,
  children,
}: {
  open: boolean;
  children: ReactNode;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <m.div
          initial={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{
            duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.normal,
            ease: MOTION_EASINGS.out,
          }}
          className="overflow-hidden"
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Flat opacity-pulse skeleton loader (no gradient shimmer).
 */
export function SkeletonBlock({ className = 'h-4 w-full rounded-[6px]' }: { className?: string }) {
  return <div aria-hidden="true" className={`bg-[#f0f2f9] skeleton-pulse ${className}`} />;
}
