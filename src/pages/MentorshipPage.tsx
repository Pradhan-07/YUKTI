import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { MentorCard } from '../components/MentorCard';
import { AnimatedAccordionContent, MaskLineReveal, SubtleReveal } from '../components/MotionPrimitives';
import { PhotoCard } from '../components/PhotoCard';
import { formatINR } from '../lib/format';
import { MOTION_EASINGS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

const PROGRAM_TYPES = [
  'All',
  'Prelims Strategy',
  'Mains Answer-Writing',
  'Optional Subject',
  'Interview / DAF Guidance',
  '1-on-1 Daily Accountability',
] as const;

const LANGUAGES = ['All', 'English', 'Hindi', 'Hindi+English'] as const;

const MENTORSHIP_FAQS = [
  {
    q: 'How is Mentorship separate from Yukti IAS Batches?',
    a: 'Batches focus on structured subject teaching for large cohorts. Mentorship pairs you 1-on-1 with a UPSC coach for timetable calibration, weekly target tracking, mock error analysis, and personal DAF preparation.',
  },
  {
    q: 'Can I switch mentors if my optional or attempt stage changes?',
    a: 'Yes. On Quarterly and Until-exam plans, you can request a mentor reassignment anytime before your next monthly cycle begins.',
  },
  {
    q: 'How do slot bookings work after checkout?',
    a: 'You pick your preferred onboarding video call slot before checkout. Once payment completes, the slot is locked and appears in your Study area.',
  },
  {
    q: 'What is included in Mains Answer-Writing mentorship?',
    a: 'Weekly scheduled 1-on-1 reviews plus annotated line-by-line evaluation of your practice Mains answers within 48 hours.',
  },
];

export function MentorshipPage() {
  const [searchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const mentors = useMarketplaceStore((s) => s.mentors);

  const [program, setProgram] = useState<string>(searchParams.get('program') || 'All');
  const [language, setLanguage] = useState<string>('All');
  const [optionalFilter, setOptionalFilter] = useState<string>('All');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const approvedMentors = useMemo(
    () => mentors.filter((m) => m.status === 'approved'),
    [mentors]
  );

  const optionals = useMemo(
    () => ['All', ...Array.from(new Set(approvedMentors.map((m) => m.optionalSubject)))],
    [approvedMentors]
  );

  const filteredMentors = useMemo(() => {
    return approvedMentors.filter((m) => {
      if (program !== 'All' && !m.programTypes.includes(program as never)) return false;
      if (language !== 'All' && !m.languages.includes(language as never)) return false;
      if (optionalFilter !== 'All' && m.optionalSubject !== optionalFilter) return false;
      return true;
    });
  }, [approvedMentors, program, language, optionalFilter]);

  return (
    <div>
      {/* 1. ROYAL HERO BAND */}
      <section className="bg-[#002991] text-[#ffffff] py-14 lg:py-24 border-b border-[#000000]">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-5">
            <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
              Separate 1-on-1 Section
            </span>
            <h1 className="type-heading-xl text-[#ffffff]">
              Personal guidance for the attempt ahead
            </h1>
            <p className="type-body-lg text-[#60cdff]">
              Work 1-on-1 with a dedicated UPSC mentor for weekly target setting, Prelims error-log audits, Mains copy reviews, and Interview DAF mock panels.
            </p>
            <div className="pt-2">
              <a
                href="#mentor-directory"
                className="button-capsule-white inline-flex items-center gap-2"
              >
                <span>Browse {approvedMentors.length} mentors</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <PhotoCard
              src="/images/mentorship-hero.webp"
              alt="1-on-1 mentorship table and strategy timeline illustration"
              surface="sky"
              variant="illustration"
              aspect="16/9"
              rounded="all"
              className="border border-[#000000]"
            />
          </div>
        </div>
      </section>

      {/* 2. STICKY FILTER BAR ON WHITE */}
      <div className="sticky top-[var(--nav-height)] z-20 bg-[#ffffff] border-b border-[#cccccc] py-3">
        <div className="container-page flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {PROGRAM_TYPES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProgram(p)}
                className={`chip-link px-3.5 py-1.5 border whitespace-nowrap ${
                  program === p
                    ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                    : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:bg-[#ffffff]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Filter mentors by language"
              className="input-plain px-3 py-1.5"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  Language: {l}
                </option>
              ))}
            </select>

            <select
              value={optionalFilter}
              onChange={(e) => setOptionalFilter(e.target.value)}
              aria-label="Filter mentors by optional"
              className="input-plain px-3 py-1.5"
            >
              {optionals.map((opt) => (
                <option key={opt} value={opt}>
                  Optional: {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. MENTOR DIRECTORY ON CANVAS-SOFT */}
      <section id="mentor-directory" className="bg-[#f0f2f9] py-14 lg:py-24">
        <div className="container-page space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <MaskLineReveal>
                <h2 className="type-heading-xl text-[#000000]">Mentor directory</h2>
              </MaskLineReveal>
              <p className="type-body-md text-[#545d68] mt-1">
                Showing <strong className="text-[#000000]">{filteredMentors.length}</strong> of {approvedMentors.length} mentors
              </p>
            </div>
          </div>

          {filteredMentors.length === 0 ? (
            <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-10 text-center space-y-4">
              <p className="type-heading-md text-[#000000]">No mentors match these filters</p>
              <button
                type="button"
                onClick={() => {
                  setProgram('All');
                  setLanguage('All');
                  setOptionalFilter('All');
                }}
                className="button-capsule"
              >
                Reset mentor filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[752px]:grid-cols-2 min-[1152px]:grid-cols-3 gap-8 auto-rows-fr">
              <AnimatePresence mode="popLayout">
                {filteredMentors.map((mentor, idx) => (
                  <m.div
                    key={mentor.id}
                    layout={!shouldReduceMotion}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                    transition={{
                      duration: 0.2,
                      delay: shouldReduceMotion ? 0 : idx * 0.04,
                      ease: MOTION_EASINGS.out,
                    }}
                    className="h-full"
                  >
                    <MentorCard mentor={mentor} />
                  </m.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW IT WORKS ON BLACK BAND WITH SKY NUMERALS */}
      <section className="bg-[#000000] text-[#ffffff] py-14 lg:py-24">
        <div className="container-page space-y-10">
          <h2 className="type-heading-xl text-[#ffffff]">How 1-on-1 mentorship works</h2>
          <div className="grid grid-cols-1 min-[752px]:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Filter by stage & optional',
                desc: 'Pick a mentor aligned with your UPSC stage, medium, and optional subject.',
              },
              {
                step: '02',
                title: 'Choose tier & calendar slot',
                desc: 'Select Monthly, Quarterly, or Until-exam coverage and reserve your first 1-on-1 slot.',
              },
              {
                step: '03',
                title: 'Weekly accountability loops',
                desc: 'Get weekly study targets, answer-sheet evaluation, and Prelims accuracy diagnostics.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-[16px] border border-[#545d68] p-6 bg-[#000000] space-y-3">
                <span className="type-heading-lg text-[#60cdff] block">{item.step}</span>
                <h3 className="type-card-title text-[#ffffff]">{item.title}</h3>
                <p className="type-body-md text-[#60cdff]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PLAN TIERS COMPARISON TABLE ON WHITE */}
      <section className="bg-[#ffffff] py-14 lg:py-24">
        <div className="container-page space-y-8">
          <h2 className="type-heading-xl text-[#000000]">Plan tiers</h2>
          <div className="rounded-[16px] border border-[#000000] overflow-x-auto bg-[#ffffff]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#000000] bg-[#f0f2f9] type-body-strong">
                  <th className="py-4 px-5">Deliverable</th>
                  <th className="py-4 px-5">Monthly (from {formatINR(3799)})</th>
                  <th className="py-4 px-5">Quarterly (from {formatINR(9999)})</th>
                  <th className="py-4 px-5">Until-exam (from {formatINR(19999)})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#000000] type-body-md">
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">1-on-1 strategy calls</td>
                  <td className="py-3.5 px-5">4 calls / month</td>
                  <td className="py-3.5 px-5">12 calls / quarter</td>
                  <td className="py-3.5 px-5 font-bold">Continuous till exam</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Mains script evaluation</td>
                  <td className="py-3.5 px-5">4 answers / week</td>
                  <td className="py-3.5 px-5">8 answers / week (48h SLA)</td>
                  <td className="py-3.5 px-5 font-bold">Unlimited copies</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">DAF &amp; interview prep</td>
                  <td className="py-3.5 px-5">—</td>
                  <td className="py-3.5 px-5">1 mock panel</td>
                  <td className="py-3.5 px-5 font-bold">Full DAF + mock panels</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. BOTTOM CTA ON SKY BAND */}
      <section className="bg-[#60cdff] text-[#000000] py-14 lg:py-20 border-y border-[#000000]">
        <div className="container-page flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="type-heading-lg text-[#000000]">Not sure which mentor fits your optional?</h2>
            <p className="type-body-lg text-[#000000]">
              Explore structured classroom cohorts or compare batches first.
            </p>
          </div>
          <Link to="/batches" className="button-primary shrink-0 inline-flex items-center gap-2">
            <span>Explore batches</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 7. FAQ ROWS ON WHITE */}
      <section className="bg-[#ffffff] py-14 lg:py-20">
        <div className="container-page max-w-[880px]">
          <MaskLineReveal>
            <h2 className="type-heading-xl text-[#000000] mb-8">Mentorship FAQs</h2>
          </MaskLineReveal>
          <div className="border-t border-[#cccccc]">
            {MENTORSHIP_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <SubtleReveal key={faq.q} delay={idx * 0.05}>
                  <div className="border-b border-[#cccccc]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer min-h-[56px]"
                    >
                      <span className="type-body-lg text-[#000000]">{faq.q}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#000000] shrink-0 transition-transform duration-[250ms] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatedAccordionContent open={isOpen}>
                      <div className="pb-5 pr-8">
                        <p className="type-body-md text-[#545d68]">{faq.a}</p>
                      </div>
                    </AnimatedAccordionContent>
                  </div>
                </SubtleReveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
