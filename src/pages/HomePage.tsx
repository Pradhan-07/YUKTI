import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGroup, m, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown, Clock } from 'lucide-react';
import { BatchCard } from '../components/BatchCard';
import {
  AnimatedAccordionContent,
  CountUpNumber,
  MaskLineReveal,
  SubtleReveal,
} from '../components/MotionPrimitives';
import { PartnerLogos } from '../components/PartnerLogos';
import { PhotoCard } from '../components/PhotoCard';
import { useToast } from '../lib/toastContext';
import { siteContent } from '../data';
import { MOTION_DURATIONS, MOTION_EASINGS, MOTION_STAGGER } from '../lib/motion';
import { useMotionApp } from '../lib/motionContext';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

const HERO_STAGES = ['Prelims', 'Mains', 'Optional', 'CSAT', 'Interview'] as const;
const HERO_LINES = ['Prepare for UPSC', 'with mentors', 'who have walked', 'the path'] as const;

export function HomePage() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { introDoneOrRevealing } = useMotionApp();
  const { pushToast } = useToast();
  const batches = useMarketplaceStore((s) => s.batches);
  const educators = useMarketplaceStore((s) => s.educators);
  const cms = useMarketplaceStore((s) => s.cms);
  const homeFaqs = useMarketplaceStore((s) => s.homeFaqs);
  const submitCounsellorRequest = useMarketplaceStore((s) => s.submitCounsellorRequest);

  const [heroTab, setHeroTab] = useState<'Batches' | 'Mentorship'>('Batches');
  const [heroStage, setHeroStage] = useState<string>('Prelims');
  const [heroLang, setHeroLang] = useState<'English' | 'Hindi'>('English');
  const [activeDot, setActiveDot] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const [cnsName, setCnsName] = useState('');
  const [cnsPhone, setCnsPhone] = useState('');
  const [cnsTime, setCnsTime] = useState('Evening (6 PM – 8 PM)');
  const [cnsSent, setCnsSent] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const approvedBatches = useMemo(
    () => batches.filter((b) => b.status === 'approved'),
    [batches]
  );

  const totalPages = Math.max(1, Math.ceil(approvedBatches.length / 3));
  const featuredBatches = useMemo(() => {
    const start = (activeDot % totalPages) * 3;
    return approvedBatches.slice(start, start + 3);
  }, [approvedBatches, activeDot, totalPages]);

  const handleFindBatches = () => {
    if (heroTab === 'Mentorship' || heroStage === 'Interview') {
      navigate('/mentorship');
      return;
    }
    const params = new URLSearchParams();
    params.set('stage', heroStage);
    params.set('language', heroLang);
    navigate(`/batches?${params.toString()}`);
  };

  const handleInlineCounsellor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cnsName.trim() || cnsPhone.replace(/\D/g, '').length < 10) return;
    submitCounsellorRequest({
      name: cnsName.trim(),
      phone: `+91 ${cnsPhone.replace(/\D/g, '').slice(-10)}`,
      preferredTime: cnsTime,
    });
    setCnsSent(true);
    pushToast({ title: 'Callback requested', description: `Preferred slot: ${cnsTime}` });
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const tabs: Array<'Batches' | 'Mentorship'> = ['Batches', 'Mentorship'];
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
      setHeroTab(tabs[nextIdx]);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. CENTERED SKY HERO BAND */}
      <section className="hero-band bg-[#60cdff] text-[#000000] flex flex-col justify-center">
        <div className="container-page max-w-[1140px] mx-auto text-center flex flex-col items-center">
          <h1 className="hero-display-headline text-[#000000] max-w-[1100px] mx-auto">
            {HERO_LINES.map((line, idx) => (
              <span key={line} className="block overflow-hidden">
                <m.span
                  className="block"
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { y: '110%', opacity: 0.01 }
                  }
                  animate={
                    introDoneOrRevealing
                      ? shouldReduceMotion
                        ? { opacity: 1 }
                        : { y: '0%', opacity: 1 }
                      : undefined
                  }
                  transition={{
                    duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.slow,
                    delay: shouldReduceMotion ? 0 : idx * MOTION_STAGGER.heroLine,
                    ease: MOTION_EASINGS.out,
                  }}
                >
                  {line}
                </m.span>
              </span>
            ))}
          </h1>

          <m.p
            className="type-body-lg text-[#000000] max-w-[660px] mx-auto mt-6"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={introDoneOrRevealing ? { opacity: 1, y: 0 } : undefined}
            transition={{
              duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.slow,
              delay: shouldReduceMotion ? 0 : 0.36,
              ease: MOTION_EASINGS.out,
            }}
          >
            {cms.heroSubheadline}
          </m.p>

          {/* Segmented toggle centered 24px below subtext */}
          <LayoutGroup id="hero-track-toggle">
            <m.div
              className="mt-6 inline-flex items-center p-1 bg-[#ffffff] rounded-full border-[3px] border-[#000000] max-w-full"
              role="tablist"
              aria-label="Choose learning track"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={introDoneOrRevealing ? { opacity: 1, scale: 1 } : undefined}
              transition={{
                duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.medium,
                delay: shouldReduceMotion ? 0 : 0.46,
                ease: MOTION_EASINGS.out,
              }}
            >
              {(['Batches', 'Mentorship'] as const).map((tab, idx) => {
                const selected = heroTab === tab;
                return (
                  <button
                    key={tab}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    onClick={() => setHeroTab(tab)}
                    className={`relative px-6 py-2.5 rounded-full type-body-strong cursor-pointer min-h-[44px] transition-colors ${
                      selected ? 'text-[#ffffff]' : 'text-[#000000]'
                    }`}
                  >
                    {selected && (
                      <m.span
                        layoutId="hero-track-thumb"
                        transition={shouldReduceMotion ? { duration: 0 } : MOTION_EASINGS.spring}
                        className="absolute inset-0 rounded-full bg-[#000000]"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </m.div>
          </LayoutGroup>

          {/* Primary CTA stacked 16px below toggle */}
          <m.div
            className="mt-4 w-full sm:w-auto flex justify-center"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={introDoneOrRevealing ? { opacity: 1, scale: 1 } : undefined}
            transition={{
              duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.medium,
              delay: shouldReduceMotion ? 0 : 0.54,
              ease: MOTION_EASINGS.out,
            }}
          >
            <Link
              to={heroTab === 'Mentorship' ? '/mentorship' : '/batches'}
              className="button-primary inline-flex items-center justify-center gap-2 w-full sm:w-auto max-w-[320px]"
            >
              <span>{heroTab === 'Mentorship' ? 'Explore mentors' : 'Explore batches'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </m.div>
        </div>
      </section>

      {/* 2. CANVAS-SOFT "FIND YOUR BATCH" SECTION */}
      <section className="bg-[#f0f2f9] py-14 lg:py-24 border-b border-[#cccccc]">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-4">
            <MaskLineReveal>
              <h2 className="type-heading-xl text-[#000000]">Find your batch</h2>
            </MaskLineReveal>
            <SubtleReveal delay={0.08}>
              <p className="type-body-lg text-[#545d68] max-w-md">
                Filter by exam stage and medium to jump straight to live or recorded cohorts.
              </p>
            </SubtleReveal>
          </div>

          <SubtleReveal delay={0.12} className="lg:col-span-6 min-w-0">
            <div className="bg-[#ffffff] rounded-[16px] p-5 sm:p-6 shadow-mockup border border-[#000000] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="type-card-title text-[#000000]">Find your batch</h3>
                <div className="inline-flex p-1 bg-[#f0f2f9] rounded-full border border-[#cccccc]">
                  {(['English', 'Hindi'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setHeroLang(lang)}
                      className={`px-3.5 py-1.5 rounded-full type-ui-small cursor-pointer ${
                        heroLang === lang ? 'bg-[#000000] text-[#ffffff]' : 'text-[#000000]'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {HERO_STAGES.map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setHeroStage(stage)}
                    className={`chip-link px-3.5 py-1.5 border ${
                      heroStage === stage
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                        : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:bg-[#ffffff]'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>

              <div className="rounded-[12px] overflow-hidden border border-[#cccccc]">
                <PhotoCard
                  src="/images/hero-illustration.webp"
                  alt="UPSC study desk editorial illustration"
                  surface="sky"
                  variant="illustration"
                  aspect="16/9"
                  rounded="all"
                />
              </div>

              <button
                type="button"
                onClick={handleFindBatches}
                className="button-capsule w-full !py-3 inline-flex items-center justify-center gap-2"
              >
                <span>See batches</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </SubtleReveal>
        </div>
      </section>

      {/* 3. WHITE LOGO MARQUEE STRIP */}
      <section className="bg-[#ffffff] border-b border-[#cccccc] py-8 overflow-hidden">
        <div className="container-page mb-4">
          <p className="type-ui-small uppercase text-[#545d68]">
            Join 28,500+ aspirants across partner educator collectives (demo)
          </p>
        </div>
        <div className="ticker-wrap overflow-hidden">
          <div className="animate-ticker flex items-center gap-16 px-4">
            <PartnerLogos />
            <PartnerLogos />
            <PartnerLogos />
          </div>
        </div>
      </section>

      {/* 3. CANVAS-SOFT FEATURES BAND ("Three focused ways...") */}
      <section className="bg-[#f0f2f9] py-14 lg:py-24 border-b border-[#cccccc]">
        <div className="container-page space-y-10">
          <MaskLineReveal>
            <h2 className="type-heading-xl text-[#000000] max-w-2xl">
              Three focused ways to structure your UPSC attempt
            </h2>
          </MaskLineReveal>
          <div className="grid grid-cols-1 min-[752px]:grid-cols-2 min-[1152px]:grid-cols-3 gap-8 auto-rows-fr">
            {[
              {
                title: 'Batches',
                copy: 'Live + recorded GS, CSAT, and Optional cohorts with daily DPPs and notes PDFs.',
                img: '/images/batches/yukti-prarambh-foundation-2027-400.webp',
                surface: 'sky' as const,
                to: '/batches',
                cta: 'Explore batches',
              },
              {
                title: 'Mentorship',
                copy: 'Separate 1-on-1 coaching for daily accountability, copy reviews, and DAF prep.',
                img: '/images/mentorship-hero.webp',
                surface: 'royal' as const,
                to: '/mentorship',
                cta: 'Browse mentors',
              },
              {
                title: 'Test series',
                copy: 'Prelims OMR simulators and Mains answer-writing labs with topic analytics.',
                img: '/images/batches/yukti-prelims-sureshot-2027-400.webp',
                surface: 'black' as const,
                to: '/batches?stage=Prelims',
                cta: 'View test series',
              },
            ].map((sol, idx) => (
              <SubtleReveal key={sol.title} delay={idx * 0.08} className="h-full">
                <article className="group h-full rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden flex flex-col justify-between transition-[transform,border-color] duration-[250ms] hover:-translate-y-1 hover:border-[#000000]">
                  <PhotoCard
                    src={sol.img}
                    alt={sol.title}
                    surface={sol.surface}
                    variant="illustration"
                    aspect="4/3"
                    rounded="top"
                    className="[&_img]:transition-transform [&_img]:duration-[600ms] group-hover:[&_img]:scale-[1.04]"
                  />
                  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <h3 className="type-heading-md text-[#000000]">{sol.title}</h3>
                      <p className="type-body-md text-[#545d68]">{sol.copy}</p>
                    </div>
                    <Link
                      to={sol.to}
                      className="type-link-label text-[#000000] inline-flex items-center gap-2 pt-2 hover:underline mt-auto"
                    >
                      <span>{sol.cta}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </SubtleReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHITE FEATURED BATCHES */}
      <section className="bg-[#ffffff] py-14 lg:py-24">
        <div className="container-page space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <MaskLineReveal>
                <h2 className="type-heading-xl text-[#000000]">Featured batches</h2>
              </MaskLineReveal>
              <p className="type-body-md text-[#545d68] mt-2">
                Each batch has its own educator collective, schedule, and transparent refund window.
              </p>
            </div>
            <Link to="/batches" className="button-capsule self-start sm:self-auto inline-flex items-center">
              All {approvedBatches.length} batches
            </Link>
          </div>

          <div className="grid grid-cols-1 min-[752px]:grid-cols-2 min-[1152px]:grid-cols-3 gap-8 auto-rows-fr">
            {featuredBatches.map((batch, idx) => (
              <SubtleReveal key={batch.id} delay={idx * 0.08} className="h-full">
                <BatchCard
                  batch={batch}
                  educator={educators.find((e) => e.id === batch.educatorId)}
                />
              </SubtleReveal>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2.5" aria-label="Featured batch pages">
            {Array.from({ length: totalPages }).map((_, dot) => (
              <button
                key={dot}
                type="button"
                aria-label={`Show batch page ${dot + 1}`}
                onClick={() => setActiveDot(dot)}
                className={`w-3 h-3 rounded-full cursor-pointer transition-colors ${
                  activeDot === dot ? 'bg-[#000000]' : 'bg-[#cccccc]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. BLACK MEDIA BAND: MENTORSHIP TEASER */}
      <section className="bg-[#000000] text-[#ffffff] py-14 lg:py-24">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-6">
            <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
              Separate Section
            </span>
            <h2 className="type-heading-xl text-[#ffffff]">
              <span className="text-[#60cdff]">1-on-1 Mentorship</span> when you need personal calibration.
            </h2>
            <p className="type-body-lg text-[#60cdff]">
              Classroom batches teach the syllabus. Mentorship keeps your daily targets, mock error logs, and Mains answer copies on track.
            </p>
            <ul className="space-y-3 type-body-md text-[#ffffff]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#60cdff] shrink-0" aria-hidden="true" />
                <span>Prelims, Mains, Optional &amp; Interview/DAF tracks</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#60cdff] shrink-0" aria-hidden="true" />
                <span>Monthly, Quarterly, and Until-exam plans</span>
              </li>
            </ul>
            <div className="pt-2">
              <Link to="/mentorship" className="button-capsule-white inline-flex items-center gap-2">
                <span>Explore mentorship</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <div className="bg-[#ffffff] text-[#000000] rounded-[40px] p-6 sm:p-8 shadow-mockup space-y-5">
              <PhotoCard
                src="/images/mentorship-hero.webp"
                alt="1-on-1 mentorship session illustration"
                surface="sky"
                variant="illustration"
                aspect="16/9"
                rounded="all"
              />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="type-ui-small uppercase text-[#545d68]">Study Area Preview</p>
                  <p className="type-card-title text-[#000000]">Slot booked • Sat 5:30 PM</p>
                </div>
                <Link to="/study" className="type-link-label text-[#000000] underline shrink-0">
                  Open study →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ROYAL STATEMENT BAND (White display type, Sky stats) */}
      <section className="bg-[#002991] text-[#ffffff] py-16 lg:py-28">
        <div className="container-page space-y-12">
          <MaskLineReveal>
            <h2 className="type-display-mega text-[#ffffff]">
              <CountUpNumber value={28500} suffix="+" /> aspirants. One plan.
            </h2>
          </MaskLineReveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-6 border-t border-[rgba(255,255,255,0.28)]">
            <SubtleReveal delay={0}>
              <p className="type-heading-xl text-[#60cdff]">
                <CountUpNumber value={35} suffix="+" />
              </p>
              <p className="type-body-md text-[#ffffff]">Independent UPSC educators (demo)</p>
            </SubtleReveal>
            <SubtleReveal delay={0.08}>
              <p className="type-heading-xl text-[#60cdff]">
                <CountUpNumber value={approvedBatches.length} suffix="+" />
              </p>
              <p className="type-body-md text-[#ffffff]">Structured GS, CSAT &amp; Optional batches</p>
            </SubtleReveal>
            <SubtleReveal delay={0.16}>
              <p className="type-heading-xl text-[#60cdff]">24h</p>
              <p className="type-body-md text-[#ffffff]">Faculty doubt resolution SLA</p>
            </SubtleReveal>
          </div>
        </div>
      </section>

      {/* 7. SKY TICKER BAND */}
      <section className="bg-[#60cdff] text-[#000000] py-6 overflow-hidden border-y border-[#000000]">
        <div className="ticker-wrap overflow-hidden">
          <div className="animate-ticker flex items-center gap-12 px-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-12 type-heading-md text-[#000000] whitespace-nowrap">
                {cms.offerTickerItems.map((line, idx) => (
                  <span key={`${i}-${idx}`} className="inline-flex items-center gap-12">
                    <span>{line}</span>
                    <span>•</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. WHITE SECTION: TESTIMONIALS, BLOG, FAQ */}
      <section className="bg-[#ffffff] py-14 lg:py-24">
        <div className="container-page space-y-20">
          {/* Testimonials */}
          <div className="space-y-8">
            <MaskLineReveal>
              <h2 className="type-heading-xl text-[#000000]">Aspirant stories (Demo)</h2>
            </MaskLineReveal>
            <div className="grid grid-cols-1 min-[752px]:grid-cols-2 min-[1152px]:grid-cols-3 gap-8">
              {siteContent.testimonials.map((t, idx) => (
                <SubtleReveal key={t.id} delay={idx * 0.08} className="h-full">
                  <blockquote className="h-full rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] flex flex-col justify-between gap-6 transition-[transform,border-color] duration-[250ms] hover:-translate-y-1 hover:border-[#000000]">
                    <p className="type-body-md text-[#000000]">&ldquo;{t.quote}&rdquo;</p>
                    <footer>
                      <p className="type-body-strong text-[#000000]">{t.studentName}</p>
                      <p className="type-caption text-[#545d68]">
                        {t.program} • {t.cohort}
                      </p>
                    </footer>
                  </blockquote>
                </SubtleReveal>
              ))}
            </div>
          </div>

          {/* Blog */}
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <MaskLineReveal>
                <h2 className="type-heading-xl text-[#000000]">From the editorial desk</h2>
              </MaskLineReveal>
              <Link to="/blog" className="type-link-label text-[#000000] inline-flex items-center gap-2 hover:underline">
                <span>All articles</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 min-[752px]:grid-cols-2 min-[1152px]:grid-cols-3 gap-8 auto-rows-fr">
              {siteContent.blogPosts.map((post, idx) => (
                <SubtleReveal key={post.id} delay={idx * 0.08} className="h-full">
                  <article className="group h-full rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden flex flex-col transition-[transform,border-color] duration-[250ms] hover:-translate-y-1 hover:border-[#000000]">
                    <Link to={`/blog/${post.slug}`} className="block">
                      <PhotoCard
                        src={post.coverImage}
                        alt={post.title}
                        surface={(['sky', 'soft-cloud', 'royal'] as const)[idx % 3]}
                        variant="illustration"
                        aspect="4/3"
                        rounded="top"
                        className="[&_img]:transition-transform [&_img]:duration-[600ms] group-hover:[&_img]:scale-[1.04]"
                      />
                    </Link>
                    <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 type-caption text-[#545d68]">
                          <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] text-[#000000] font-bold">
                            {post.category}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {post.readTime}
                          </span>
                        </div>
                        <Link to={`/blog/${post.slug}`} className="block">
                          <h3 className="type-card-title text-[#000000] group-hover:underline line-clamp-2">
                            {post.title}
                          </h3>
                        </Link>
                        <p className="type-body-md text-[#545d68]">{post.excerpt}</p>
                      </div>
                    </div>
                  </article>
                </SubtleReveal>
              ))}
            </div>
          </div>

          {/* FAQ Rows */}
          <div className="max-w-[880px]">
            <h2 className="type-heading-xl text-[#000000] mb-8">Frequently asked questions</h2>
            <div className="border-t border-[#cccccc]">
              {homeFaqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq.q} className="border-b border-[#cccccc]">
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
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatedAccordionContent open={isOpen}>
                      <div className="pb-5 pr-8">
                        <p className="type-body-md text-[#545d68]">{faq.a}</p>
                      </div>
                    </AnimatedAccordionContent>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. CANVAS-SOFT FORM BAND: TALK TO A COUNSELLOR */}
      <section className="bg-[#f0f2f9] py-14 lg:py-24 border-t border-[#cccccc]">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-4">
            <h2 className="type-heading-xl text-[#000000]">Talk to a counsellor</h2>
            <p className="type-body-lg text-[#545d68]">
              Unsure whether to start with a Foundation batch, Prelims crash, or 1-on-1 mentorship? Request a callback.
            </p>
          </div>

          <div className="lg:col-span-6 min-w-0 bg-[#ffffff] rounded-[16px] border border-[#cccccc] p-6 sm:p-8">
            {cnsSent ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-[#000000] mx-auto" aria-hidden="true" />
                <h3 className="type-heading-md text-[#000000]">Callback requested</h3>
                <p className="type-body-md text-[#545d68]">
                  We&apos;ll call +91 {cnsPhone.replace(/\D/g, '').slice(-10)} during {cnsTime}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleInlineCounsellor} className="space-y-4">
                <div className="floating-field">
                  <label htmlFor="home-cns-name" className="floating-label">
                    Full name
                  </label>
                  <input
                    id="home-cns-name"
                    type="text"
                    required
                    value={cnsName}
                    onChange={(e) => setCnsName(e.target.value)}
                    placeholder="Ananya Verma"
                    className="floating-input"
                  />
                </div>
                <div className="floating-field">
                  <label htmlFor="home-cns-phone" className="floating-label">
                    Mobile number (+91)
                  </label>
                  <input
                    id="home-cns-phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={cnsPhone}
                    onChange={(e) => setCnsPhone(e.target.value)}
                    placeholder="9876543210"
                    className="floating-input"
                  />
                </div>
                <div className="floating-field">
                  <label htmlFor="home-cns-time" className="floating-label">
                    Preferred time
                  </label>
                  <select
                    id="home-cns-time"
                    value={cnsTime}
                    onChange={(e) => setCnsTime(e.target.value)}
                    className="floating-input"
                  >
                    <option>Morning (10 AM – 12 PM)</option>
                    <option>Afternoon (2 PM – 5 PM)</option>
                    <option>Evening (6 PM – 8 PM)</option>
                  </select>
                </div>
                <button type="submit" className="button-capsule w-full">
                  Request callback
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 10. BLACK APP BAND */}
      <section className="bg-[#000000] text-[#ffffff] py-14 lg:py-24">
        <div className="container-page flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
          <div className="space-y-4 max-w-xl">
            <h2 className="type-heading-xl text-[#60cdff]">All in the Yukti IAS app</h2>
            <p className="type-body-lg text-[#ffffff]">
              Download lecture notes, watch offline in audio mode, and track your daily planner streak.
            </p>
          </div>

          <div className="bg-[#ffffff] text-[#000000] rounded-[16px] p-5 flex items-center gap-4 shrink-0">
            <svg className="w-16 h-16 shrink-0" viewBox="0 0 64 64" aria-label="Get the app QR">
              <rect width="64" height="64" fill="#ffffff" />
              <rect x="4" y="4" width="18" height="18" fill="none" stroke="#000000" strokeWidth="4" />
              <rect x="10" y="10" width="6" height="6" fill="#000000" />
              <rect x="42" y="4" width="18" height="18" fill="none" stroke="#000000" strokeWidth="4" />
              <rect x="48" y="10" width="6" height="6" fill="#000000" />
              <rect x="4" y="42" width="18" height="18" fill="none" stroke="#000000" strokeWidth="4" />
              <rect x="10" y="48" width="6" height="6" fill="#000000" />
              <rect x="28" y="24" width="10" height="10" fill="#000000" />
              <rect x="44" y="28" width="12" height="8" fill="#000000" />
              <rect x="28" y="44" width="12" height="12" fill="#000000" />
            </svg>
            <div>
              <p className="type-body-strong text-[#000000]">Get the app</p>
              <p className="type-caption text-[#545d68]">iOS &amp; Android (Demo)</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
