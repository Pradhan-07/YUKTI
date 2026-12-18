import { useState } from 'react';
import { LayoutGroup, m, useReducedMotion } from 'framer-motion';
import { ChevronDown, Play, RefreshCw } from 'lucide-react';
import {
  AnimatedAccordionContent,
  AnimatedProgressBar,
  AnimatedProgressRing,
  CheckDrawIcon,
  CountUpNumber,
  FloatingIllustration,
  MaskLineReveal,
  SkeletonBlock,
  SubtleReveal,
} from '../components/MotionPrimitives';
import { PhotoCard } from '../components/PhotoCard';
import { StatTile } from '../components/ui/StatTile';
import { useToast } from '../lib/toastContext';
import { MOTION_DURATIONS, MOTION_EASINGS, MOTION_STAGGER } from '../lib/motion';

export function MotionShowcasePage() {
  const shouldReduceMotion = useReducedMotion();
  const { pushToast } = useToast();
  const [replayKey, setReplayKey] = useState(0);
  const [tab, setTab] = useState<'Batches' | 'Mentorship' | 'Tests'>('Batches');
  const [accordionOpen, setAccordionOpen] = useState(true);
  const [shakeKey, setShakeKey] = useState(0);

  return (
    <div className="bg-[#f0f2f9]">
      {/* Header Band */}
      <section className="bg-[#60cdff] text-[#000000] py-14 border-b border-[#000000]">
        <div className="container-page space-y-3">
          <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] border border-[#000000] type-ui-small">
            Dev Motion Showcase
          </span>
          <MaskLineReveal immediate>
            <h1 className="type-heading-xl text-[#000000]">Yukti IAS Motion System</h1>
          </MaskLineReveal>
          <p className="type-body-lg text-[#000000] max-w-2xl">
            Tokens, LazyMotion primitives, surface-preserving transitions, and reduced-motion fallbacks.
          </p>
          <p className="type-ui-md text-[#000000]">
            Reduced motion active: <strong>{shouldReduceMotion ? 'Yes (transforms disabled)' : 'No (full motion)'}</strong>
          </p>
        </div>
      </section>

      <div className="container-page py-14 space-y-12">
        {/* 1. Tokens Table */}
        <section className="bg-[#ffffff] rounded-[16px] border border-[#000000] p-6 space-y-4">
          <h2 className="type-heading-md text-[#000000]">1. Motion Tokens (src/lib/motion.ts)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 type-ui-md">
            <div className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-1">
              <p className="type-ui-small uppercase text-[#545d68]">Durations</p>
              <p className="text-[#000000] font-bold">
                {Object.entries(MOTION_DURATIONS)
                  .map(([k, v]) => `${k}: ${Math.round(v * 1000)}ms`)
                  .join(' • ')}
              </p>
            </div>
            <div className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-1">
              <p className="type-ui-small uppercase text-[#545d68]">Easings</p>
              <p className="text-[#000000] font-bold">
                out: (.22,1,.36,1) • inOut: (.65,0,.35,1) • spring: 260/24
              </p>
            </div>
            <div className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-1">
              <p className="type-ui-small uppercase text-[#545d68]">Staggers</p>
              <p className="text-[#000000] font-bold">
                {Object.entries(MOTION_STAGGER)
                  .map(([k, v]) => `${k}: ${Math.round(v * 1000)}ms`)
                  .join(' • ')}
              </p>
            </div>
          </div>
        </section>

        {/* 2. Mask Rise & Toggle */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-[#ffffff] rounded-[16px] border border-[#cccccc] p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="type-heading-md text-[#000000]">2. Mask Line Reveal &amp; Draw</h2>
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="button-capsule-outlined !py-2 !px-4 type-ui-small inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Replay</span>
              </button>
            </div>

            <div key={replayKey} className="space-y-4 p-5 rounded-[12px] bg-[#60cdff] border border-[#000000]">
              <MaskLineReveal immediate delay={0}>
                <p className="type-heading-lg text-[#000000]">Mask Line 01</p>
              </MaskLineReveal>
              <MaskLineReveal immediate delay={0.1}>
                <p className="type-heading-lg text-[#000000]">Mask Line 02</p>
              </MaskLineReveal>
              <div className="flex items-center gap-3 pt-2">
                <div className="w-10 h-10 rounded-full bg-[#000000] inline-flex items-center justify-center">
                  <CheckDrawIcon strokeColor="#ffffff" size={22} />
                </div>
                <span className="type-body-strong text-[#000000]">SVG stroke draw check (600ms)</span>
              </div>
            </div>
          </div>

          <div className="bg-[#ffffff] rounded-[16px] border border-[#cccccc] p-6 space-y-5">
            <h2 className="type-heading-md text-[#000000]">3. LayoutId Tabs, Accordion &amp; Feedback</h2>

            <LayoutGroup id="motion-demo-tabs">
              <div className="inline-flex p-1 bg-[#ffffff] rounded-full border-[3px] border-[#000000]">
                {(['Batches', 'Mentorship', 'Tests'] as const).map((t) => {
                  const selected = tab === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTab(t)}
                      className={`relative px-5 py-2 rounded-full type-ui-md font-bold cursor-pointer ${
                        selected ? 'text-[#ffffff]' : 'text-[#000000]'
                      }`}
                    >
                      {selected && (
                        <m.span
                          layoutId="motion-demo-pill"
                          transition={shouldReduceMotion ? { duration: 0 } : MOTION_EASINGS.spring}
                          className="absolute inset-0 bg-[#000000] rounded-full"
                        />
                      )}
                      <span className="relative z-10">{t}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <div className="border-y border-[#cccccc]">
              <button
                type="button"
                onClick={() => setAccordionOpen((v) => !v)}
                className="w-full py-3.5 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="type-body-strong text-[#000000]">Animated height accordion (250ms)</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-[250ms] ${accordionOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatedAccordionContent open={accordionOpen}>
                <p className="pb-4 type-ui-md text-[#545d68]">
                  Height animates cleanly between 0 and auto without triggering parent layout thrash.
                </p>
              </AnimatedAccordionContent>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  pushToast({
                    title: 'Motion Toast Demo',
                    description: 'Auto-dismissing with 2px ink line.',
                  })
                }
                className="button-capsule !py-2.5 !px-5 inline-flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Trigger Toast</span>
              </button>
              <button
                type="button"
                onClick={() => setShakeKey((k) => k + 1)}
                className="button-capsule-outlined !py-2.5 !px-5"
              >
                Trigger Error Shake
              </button>
            </div>

            <m.div
              key={shakeKey}
              animate={
                shakeKey > 0 && !shouldReduceMotion
                  ? { x: [0, -8, 8, -4, 4, 0] }
                  : undefined
              }
              transition={{ duration: 0.4 }}
              className="p-3.5 rounded-[8px] bg-[#f0f2f9] border border-[#000000] type-ui-md text-[#000000]"
            >
              Validation / failure shake surface
            </m.div>
          </div>
        </section>

        {/* 3. Counters, Progress, Skeleton & Empty Float */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatTile index={0} tone="royal" label="Counter" value="28,500+" sublabel="CountUpNumber below" />
          <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-5 space-y-3">
            <p className="type-ui-small uppercase text-[#545d68]">CountUp &amp; Bar</p>
            <p className="type-heading-md text-[#000000]">
              <CountUpNumber value={28500} suffix="+" />
            </p>
            <AnimatedProgressBar percent={74} />
          </div>
          <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-5 flex items-center justify-between gap-3">
            <div>
              <p className="type-ui-small uppercase text-[#545d68]">Progress Ring</p>
              <p className="type-ui-md text-[#000000] mt-1">Batch completion</p>
            </div>
            <AnimatedProgressRing percent={68} size={60} />
          </div>
          <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-5 space-y-2.5">
            <p className="type-ui-small uppercase text-[#545d68]">Skeleton Pulse</p>
            <SkeletonBlock className="h-4 w-3/4 rounded-[6px]" />
            <SkeletonBlock className="h-4 w-full rounded-[6px]" />
            <SkeletonBlock className="h-4 w-1/2 rounded-[6px]" />
          </div>
        </section>

        {/* 4. Hover Lift + Floating Empty State */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <SubtleReveal>
            <div className="group rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden transition-[transform,border-color] duration-[250ms] hover:-translate-y-1 hover:border-[#000000]">
              <PhotoCard
                src="/images/batches/yukti-prarambh-foundation-2027-400.webp"
                alt="Hover card lift & 1.04 scale demo"
                surface="sky"
                aspect="16/9"
                rounded="top"
                className="[&_img]:transition-transform [&_img]:duration-[600ms] group-hover:[&_img]:scale-[1.04]"
              />
              <div className="p-6">
                <h3 className="type-card-title text-[#000000]">Card hover (-4px &amp; 1.04 image scale)</h3>
                <p className="type-body-md text-[#545d68] mt-1">Hover to inspect border transition and clipped image zoom.</p>
              </div>
            </div>
          </SubtleReveal>

          <SubtleReveal delay={0.08}>
            <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-8 flex flex-col items-center justify-center text-center space-y-4">
              <FloatingIllustration className="max-w-[200px] w-full">
                <PhotoCard
                  src="/images/empty-doubts.webp"
                  alt="Floating empty illustration"
                  surface="soft-cloud"
                  aspect="4/3"
                  rounded="all"
                />
              </FloatingIllustration>
              <p className="type-body-strong text-[#000000]">Empty-state 6px idle float (4s loop)</p>
            </div>
          </SubtleReveal>
        </section>
      </div>
    </div>
  );
}
