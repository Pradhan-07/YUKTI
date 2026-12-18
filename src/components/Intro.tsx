import { useCallback, useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { MOTION_EASINGS } from '../lib/motion';

const LETTERS = ['Y', 'U', 'K', 'T', 'I'] as const;

type IntroPhase = 'boot' | 'active' | 'fast-skip' | 'reduced';

interface IntroProps {
  onRevealStart: () => void;
  onComplete: () => void;
}

export function Intro({ onRevealStart, onComplete }: IntroProps) {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<IntroPhase>(shouldReduceMotion ? 'reduced' : 'boot');
  const [curtainPhase, setCurtainPhase] = useState<'hidden' | 'cover' | 'exit'>('hidden');
  const [lettersLift, setLettersLift] = useState(false);

  const revealedRef = useRef(false);
  const finishedRef = useRef(false);

  const triggerReveal = useCallback(() => {
    if (!revealedRef.current) {
      revealedRef.current = true;
      onRevealStart();
    }
  }, [onRevealStart]);

  const finishIntro = useCallback(() => {
    if (!finishedRef.current) {
      finishedRef.current = true;
      triggerReveal();
      onComplete();
    }
  }, [triggerReveal, onComplete]);

  const handleSkip = useCallback(() => {
    if (finishedRef.current || phase === 'fast-skip') return;
    setPhase('fast-skip');
    setCurtainPhase('exit');
    triggerReveal();
    window.setTimeout(() => {
      finishIntro();
    }, 300);
  }, [phase, triggerReveal, finishIntro]);

  // Lock body scroll during intro
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Reduced-motion 0.6s solid-black fade containing static YUKTI
  useEffect(() => {
    if (!shouldReduceMotion) return;
    const tReveal = window.setTimeout(() => triggerReveal(), 300);
    const tDone = window.setTimeout(() => finishIntro(), 600);
    return () => {
      window.clearTimeout(tReveal);
      window.clearTimeout(tDone);
    };
  }, [shouldReduceMotion, triggerReveal, finishIntro]);

  // Wait for fonts (800ms cap) then run exact 3.00s timeline
  useEffect(() => {
    if (shouldReduceMotion) return;

    let cancelled = false;
    const fontWait =
      document.fonts && document.fonts.ready
        ? Promise.race([
            document.fonts.ready.then(() => undefined),
            new Promise<void>((res) => window.setTimeout(res, 800)),
          ])
        : Promise.resolve();

    const timers: number[] = [];

    fontWait.then(() => {
      if (cancelled || finishedRef.current) return;
      setPhase('active');

      // 1.70s: letters scale 1.06 + lift 12px while SKY curtain slides up over black (0.5s)
      timers.push(
        window.setTimeout(() => {
          if (finishedRef.current) return;
          setLettersLift(true);
          setCurtainPhase('cover');
        }, 1700)
      );

      // 2.20s: SKY curtain slides up and out (0.8s)
      timers.push(
        window.setTimeout(() => {
          if (finishedRef.current) return;
          setCurtainPhase('exit');
        }, 2200)
      );

      // 2.40s: real hero headline lines begin mask reveal overlapping curtain reveal
      timers.push(
        window.setTimeout(() => {
          triggerReveal();
        }, 2400)
      );

      // 3.00s: intro unmounts cleanly
      timers.push(
        window.setTimeout(() => {
          finishIntro();
        }, 3000)
      );
    });

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [shouldReduceMotion, triggerReveal, finishIntro]);

  // Keyboard shortcuts to skip: Esc, Enter, Space
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip]);

  if (shouldReduceMotion || phase === 'reduced') {
    return (
      <m.div
        className="fixed inset-0 z-[9999] bg-[#000000] flex items-center justify-center select-none"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <span
          aria-hidden="true"
          className="text-[#60cdff] leading-none tracking-normal font-black"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(88px, 24vw, 340px)',
          }}
        >
          YUKTI
        </span>
      </m.div>
    );
  }

  const hideBlackStage = curtainPhase === 'exit' || phase === 'fast-skip';

  return (
    <div
      className={`fixed inset-0 z-[9999] overflow-hidden select-none ${
        hideBlackStage ? 'bg-transparent pointer-events-none' : 'bg-[#000000]'
      }`}
      role="presentation"
    >
      {/* Decorative Black Stage + Wordmark (removed once Sky curtain covers screen at 2.20s) */}
      {!hideBlackStage && (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-[#000000] flex flex-col items-center justify-center px-4"
        >
          {phase !== 'boot' && (
            <>
              <m.div
                className="flex items-center justify-center whitespace-nowrap"
                animate={lettersLift ? { scale: 1.06, y: -12 } : { scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: MOTION_EASINGS.inOut }}
              >
                {LETTERS.map((char, idx) => (
                  <span key={char} className="inline-block overflow-hidden">
                    <m.span
                      className="inline-block text-[#60cdff] font-black tracking-normal leading-none"
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'clamp(88px, 24vw, 340px)',
                      }}
                      initial={{ y: '110%' }}
                      animate={{ y: '0%' }}
                      transition={{
                        duration: 0.7,
                        delay: 0.2 + idx * 0.09,
                        ease: MOTION_EASINGS.out,
                      }}
                    >
                      {char}
                    </m.span>
                  </span>
                ))}
              </m.div>

              {/* Hold caption 1.20s -> fades in 24px under YUKTI */}
              <m.p
                className="type-ui-md mt-6"
                style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, delay: 1.2, ease: 'easeOut' }}
              >
                UPSC, structured.
              </m.p>
            </>
          )}
        </div>
      )}

      {/* Bottom 3px white progress line: 1.20s - 2.40s */}
      {phase === 'active' && !hideBlackStage && (
        <m.div
          aria-hidden="true"
          className="fixed bottom-0 left-0 right-0 h-[3px] bg-[#ffffff] origin-left z-10"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.2, delay: 1.2, ease: 'linear' }}
        />
      )}

      {/* Full-bleed solid SKY #60cdff curtain */}
      <m.div
        aria-hidden="true"
        className="fixed inset-0 bg-[#60cdff] z-20 pointer-events-none"
        initial={{ y: '100%' }}
        animate={{
          y:
            curtainPhase === 'hidden'
              ? '100%'
              : curtainPhase === 'cover'
                ? '0%'
                : '-100%',
        }}
        transition={
          phase === 'fast-skip'
            ? { duration: 0.3, ease: MOTION_EASINGS.out }
            : curtainPhase === 'exit'
              ? { duration: 0.8, ease: MOTION_EASINGS.out }
              : { duration: 0.5, ease: MOTION_EASINGS.inOut }
        }
      />

      {/* Accessible Skip control */}
      {!hideBlackStage && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed bottom-6 right-6 z-30 px-4 py-2 type-ui-md text-[#ffffff] hover:underline focus-visible:outline-2 focus-visible:outline-[#ffffff] cursor-pointer min-h-[44px]"
        >
          Skip
        </button>
      )}
    </div>
  );
}
