import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, m, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  Heart,
  Minus,
  Pause,
  PhoneCall,
  Play,
  Printer,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Users,
  X,
} from 'lucide-react';
import { AnimatedAccordionContent } from '../components/MotionPrimitives';
import { PhotoCard } from '../components/PhotoCard';
import { SEOHead } from '../components/SEOHead';
import { trackEvent } from '../lib/analytics';
import { useToast } from '../lib/toastContext';
import { formatINR, formatIndianNumber } from '../lib/format';
import { MOTION_EASINGS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import type { DemoLecture, SurfaceColor } from '../types';

const SECTION_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'educators', label: 'Educators' },
  { id: 'demo', label: 'Demo' },
  { id: 'updates', label: 'Updates' },
  { id: 'faqs', label: 'FAQs' },
] as const;

const HEADER_SURFACE_CLASS: Record<SurfaceColor, string> = {
  sky: 'surface-sky border-b border-[#000000]',
  royal: 'surface-royal border-b border-[#000000]',
  black: 'surface-black border-b border-[#000000]',
  'soft-cloud': 'surface-soft-cloud border-b border-[#cccccc]',
};

export function BatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { pushToast } = useToast();

  const batches = useMarketplaceStore((s) => s.batches);
  const educators = useMarketplaceStore((s) => s.educators);
  const user = useMarketplaceStore((s) => s.user);
  const enrolledBatchIds = useMarketplaceStore((s) => s.enrolledBatchIds);
  const addToCart = useMarketplaceStore((s) => s.addToCart);
  const setCheckoutItem = useMarketplaceStore((s) => s.setCheckoutItem);
  const openLoginModal = useMarketplaceStore((s) => s.openLoginModal);
  const openCounsellorModal = useMarketplaceStore((s) => s.openCounsellorModal);

  const batch = useMemo(
    () => batches.find((b) => b.slug === id || b.id === id),
    [batches, id]
  );

  const peerCandidates = useMemo(
    () => batches.filter((b) => b.status === 'approved' && b.id !== batch?.id),
    [batches, batch?.id]
  );

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [scheduleWeek, setScheduleWeek] = useState<'thisWeek' | 'nextWeek'>('thisWeek');
  const [openSubjectId, setOpenSubjectId] = useState<string | null | undefined>(undefined);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [comparePeerId, setComparePeerId] = useState<string>('');
  const [activeDemo, setActiveDemo] = useState<DemoLecture | null>(null);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    if (batch) {
      trackEvent('batch_view', { batchId: batch.id, title: batch.title, price: batch.price });
    }
  }, [batch?.id]);

  useEffect(() => {
    const handleScroll = () => {
      let current = 'overview';
      for (const tab of SECTION_TABS) {
        const el = document.getElementById(`section-${tab.id}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) current = tab.id;
        }
      }
      setActiveTab(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!batch) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="type-heading-lg text-[#000000]">Batch not found</h1>
        <p className="type-body-md text-[#545d68]">
          This batch could not be found in the Yukti IAS catalog.
        </p>
        <Link to="/batches" className="button-primary inline-flex items-center">
          Browse all batches
        </Link>
      </div>
    );
  }

  const surface: SurfaceColor = batch.surface ?? 'sky';
  const isDarkSurface = surface === 'royal' || surface === 'black';

  const batchEducators = educators.filter(
    (e) => e.id === batch.educatorId || batch.educatorIds.includes(e.id)
  );
  const leadEducator = educators.find((e) => e.id === batch.educatorId) ?? batchEducators[0];
  const effectiveOpenSubjectId =
    openSubjectId === undefined ? (batch.syllabus[0]?.id ?? null) : openSubjectId;
  const comparePeer = peerCandidates.find((b) => b.id === comparePeerId) ?? peerCandidates[0];
  const isEnrolled = enrolledBatchIds.includes(batch.id);

  const buildCartItem = () => ({
    id: `batch-${batch.id}`,
    type: 'batch' as const,
    itemId: batch.id,
    title: batch.title,
    subtitle: `${batch.categoryTag} • ${batch.language}`,
    thumbnail: batch.thumbnail400 || batch.image,
    price: batch.price,
    mrp: batch.mrp,
    educatorOrMentorName: leadEducator?.name ?? batch.instituteName,
    validity: batch.validity,
    startDate: batch.startDate,
    stage: batch.stage,
  });

  const handleBuyNow = () => {
    if (isEnrolled) {
      navigate(`/study/${batch.id}`);
      return;
    }
    setCheckoutItem(buildCartItem());
    if (!user.signedIn) openLoginModal('/checkout');
    else navigate('/checkout');
  };

  const handleAddToCart = () => {
    addToCart(buildCartItem());
    setAddedFeedback(true);
    pushToast({ title: 'Added to cart', description: batch.title });
    setTimeout(() => setAddedFeedback(false), 2400);
  };

  const scrollToSection = (tabId: string) => {
    setActiveTab(tabId);
    const el = document.getElementById(`section-${tabId}`);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const inclusionRows = [
    { label: 'Live + recorded classes with HD archive', included: batch.inclusions.liveAndRecorded },
    { label: 'Class notes PDFs (downloadable)', included: batch.inclusions.classNotesPdf },
    { label: 'Daily Practice Problems (DPPs) with solutions', included: batch.inclusions.dppsWithSolutions },
    { label: 'Prelims & Mains sectional test series', included: batch.inclusions.prelimsMainsTests },
    { label: '24-hour faculty doubt support', included: batch.inclusions.doubtSupport24h },
    { label: 'Mains answer-writing copy evaluation', included: batch.inclusions.answerEvaluation },
    { label: 'Monthly mentor connect & strategy Q&A', included: batch.inclusions.mentorConnect },
  ];

  const scheduleRows = batch.weeklySchedule[scheduleWeek] ?? [];

  return (
    <div className="bg-[#ffffff] pb-24 lg:pb-0">
      <SEOHead
        title={`${batch.title} — Yukti IAS`}
        description={batch.subtitle}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: batch.title,
          description: batch.subtitle,
          provider: { '@type': 'Organization', name: batch.instituteName },
        }}
      />
      {/* HEADER BAND IN BATCH'S OWN SURFACE COLOUR */}
      <section className={`${HEADER_SURFACE_CLASS[surface]} pt-6 pb-12`}>
        <div className="container-page space-y-6">
          <div className={`flex items-center gap-2 type-caption overflow-x-auto whitespace-nowrap ${isDarkSurface ? 'text-[#60cdff]' : 'text-[#000000]'}`}>
            <Link to="/" className="hover:underline">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <Link to="/batches" className="hover:underline">Batches</Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-bold truncate">{batch.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {batch.isNew && <span className="badge-new">New</span>}
                <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
                  {batch.mode}
                </span>
                <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
                  {batch.language}
                </span>
                <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
                  {batch.targetBadge}
                </span>
              </div>

              <h1 className={`type-heading-lg ${isDarkSurface ? 'text-[#ffffff]' : 'text-[#000000]'}`}>
                {batch.title}
              </h1>
              <p className={`type-body-lg ${isDarkSurface ? 'text-[#60cdff]' : 'text-[#000000]'}`}>
                {batch.subtitle}
              </p>

              <div className={`flex flex-wrap items-center gap-6 pt-2 type-ui-md ${isDarkSurface ? 'text-[#ffffff]' : 'text-[#000000]'}`}>
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                  {batch.rating.toFixed(1)} ({formatIndianNumber(batch.reviewsCount)} reviews)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  {formatIndianNumber(batch.enrolledCount)} enrolled
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setWishlisted((w) => !w);
                    pushToast({ title: wishlisted ? 'Removed from wishlist' : 'Saved to wishlist' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000] cursor-pointer hover:bg-[#f0f2f9]"
                >
                  <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-[#000000]' : ''}`} aria-hidden="true" />
                  {wishlisted ? 'Wishlisted' : 'Wishlist'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    pushToast({ title: 'Batch link copied' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000] cursor-pointer hover:bg-[#f0f2f9]"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Share
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000] cursor-pointer hover:bg-[#f0f2f9]"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  Print syllabus
                </button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <PhotoCard
                src={batch.image}
                alt={batch.title}
                surface={surface}
                variant="illustration"
                aspect="4/3"
                rounded="all"
                className="border border-[#000000]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* MAIN 2-COLUMN CONTENT + STICKY PRICE CARD */}
      <div className="container-page py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-12 min-w-0">
          {/* Sticky Tabs on White with sliding active pill */}
          <div className="sticky top-[var(--nav-height)] z-20 bg-[#ffffff] py-3 border-b border-[#cccccc] -mx-4 px-4 sm:mx-0 sm:px-0">
            <LayoutGroup id="batch-detail-tabs">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar" role="tablist" aria-label="Batch sections">
                {SECTION_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => scrollToSection(tab.id)}
                      className={`relative chip-link px-4 py-2 border whitespace-nowrap ${
                        isActive
                          ? 'text-[#ffffff] border-[#000000] font-bold'
                          : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:bg-[#ffffff]'
                      }`}
                    >
                      {isActive && (
                        <m.span
                          layoutId="batch-detail-tab-bg"
                          transition={shouldReduceMotion ? { duration: 0 } : MOTION_EASINGS.spring}
                          className="absolute inset-0 bg-[#000000] rounded-[4px]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* 1. OVERVIEW */}
          <section id="section-overview" className="space-y-6 scroll-mt-32">
            <h2 className="type-heading-md text-[#000000]">About the batch</h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Duration', val: batch.duration },
                { label: 'Validity', val: batch.validity },
                { label: 'Mode', val: batch.mode },
                { label: 'Language', val: batch.language },
              ].map((stat) => (
                <div key={stat.label} className="rounded-[12px] border border-[#cccccc] bg-[#f0f2f9] p-4 space-y-1">
                  <p className="type-caption text-[#545d68]">{stat.label}</p>
                  <p className="type-body-strong text-[#000000]">{stat.val}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
              <h3 className="type-body-strong text-[#000000] text-[20px]">What&apos;s included</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {inclusionRows.map((item) => (
                  <li key={item.label} className="flex items-start gap-2.5 type-ui-md">
                    <span
                      className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 mt-0.5 ${
                        item.included ? 'bg-[#000000] text-[#ffffff]' : 'bg-[#f0f2f9] text-[#545d68]'
                      }`}
                    >
                      {item.included ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Minus className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                    <span className={item.included ? 'text-[#000000]' : 'text-[#696969] line-through'}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 2. DEMO LECTURES */}
          <section id="section-demo" className="space-y-4 scroll-mt-32">
            <h2 className="type-heading-md text-[#000000]">Free demo lectures</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {batch.demoLectures.map((demo) => (
                <div key={demo.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-ui-small text-[#000000]">
                      {demo.subject}
                    </span>
                    <span className="inline-flex items-center gap-1 type-caption text-[#545d68]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {demo.duration}
                    </span>
                  </div>
                  <h3 className="type-body-strong text-[#000000] text-[18px]">{demo.title}</h3>
                  <p className="type-ui-md text-[#545d68]">{demo.summary}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#cccccc]">
                    <span className="type-caption text-[#545d68]">{demo.educatorName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveDemo(demo);
                        setDemoPlaying(true);
                      }}
                      className="button-capsule !py-2 !px-4 text-[14px] inline-flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Watch demo</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. WEEKLY SCHEDULE */}
          <section id="section-schedule" className="space-y-4 scroll-mt-32">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="type-heading-md text-[#000000]">Weekly schedule</h2>
              <div className="inline-flex p-1 bg-[#f0f2f9] rounded-full border border-[#cccccc]">
                {(['thisWeek', 'nextWeek'] as const).map((wk) => (
                  <button
                    key={wk}
                    type="button"
                    onClick={() => setScheduleWeek(wk)}
                    className={`px-4 py-1.5 rounded-full type-ui-small cursor-pointer ${
                      scheduleWeek === wk ? 'bg-[#000000] text-[#ffffff]' : 'text-[#000000]'
                    }`}
                  >
                    {wk === 'thisWeek' ? 'This week' : 'Next week'}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[16px] border border-[#000000] overflow-x-auto bg-[#ffffff]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#000000] bg-[#f0f2f9] type-body-strong">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Subject &amp; Topic</th>
                    <th className="py-3 px-4">Educator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#000000] type-ui-md">
                  {scheduleRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 px-4 text-center text-[#545d68]">
                        Next week schedule publishes every Friday at 6:00 PM IST.
                      </td>
                    </tr>
                  ) : (
                    scheduleRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3.5 px-4 font-bold whitespace-nowrap">{row.date}</td>
                        <td className="py-3.5 px-4 text-[#545d68] whitespace-nowrap">{row.time}</td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-[#000000]">{row.subject}</p>
                          <p className="type-caption text-[#545d68]">{row.topic}</p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">{row.educator}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. SYLLABUS ACCORDION */}
          <section id="section-syllabus" className="space-y-4 scroll-mt-32">
            <h2 className="type-heading-md text-[#000000]">Syllabus breakdown</h2>
            <div className="space-y-3">
              {batch.syllabus.map((subj) => {
                const isOpen = effectiveOpenSubjectId === subj.id;
                return (
                  <div key={subj.id} className="rounded-[16px] border border-[#cccccc] overflow-hidden bg-[#ffffff]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenSubjectId(isOpen ? null : subj.id)}
                      className="w-full p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#f0f2f9]"
                    >
                      <div>
                        <h3 className="type-body-strong text-[#000000] text-[18px]">{subj.subject}</h3>
                        <p className="type-caption text-[#545d68]">
                          {subj.chapters.length} chapters • {subj.totalHours} hours
                        </p>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#000000] transition-transform duration-[250ms] ${isOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatedAccordionContent open={isOpen}>
                      <div className="border-t border-[#cccccc] divide-y divide-[#cccccc]">
                        {subj.chapters.map((ch) => (
                          <div key={ch.id} className="p-5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="type-body-strong text-[#000000]">{ch.title}</p>
                              <div className="flex flex-wrap gap-2 type-caption">
                                <span className="px-2.5 py-0.5 rounded-[4px] bg-[#f0f2f9]">{ch.lecturesCount} Lectures</span>
                                <span className="px-2.5 py-0.5 rounded-[4px] bg-[#f0f2f9]">{ch.dppsCount} DPPs</span>
                                <span className="px-2.5 py-0.5 rounded-[4px] bg-[#f0f2f9]">{ch.notesCount} Notes</span>
                                <span className="px-2.5 py-0.5 rounded-[4px] bg-[#f0f2f9]">{ch.testsCount} Tests</span>
                              </div>
                            </div>
                            <p className="type-ui-md text-[#545d68]">Topics: {ch.topics.join(' • ')}</p>
                          </div>
                        ))}
                      </div>
                    </AnimatedAccordionContent>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. EDUCATORS */}
          <section id="section-educators" className="space-y-4 scroll-mt-32">
            <h2 className="type-heading-md text-[#000000]">Know your educators</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {batchEducators.map((edu, idx) => (
                <Link
                  key={edu.id}
                  to={`/educators/${edu.id}`}
                  className="rounded-[16px] border border-[#cccccc] overflow-hidden bg-[#ffffff] hover:border-[#000000] transition-colors block"
                >
                  <PhotoCard
                    src={edu.portrait}
                    alt={edu.name}
                    surface={(['sky', 'soft-cloud', 'royal'] as const)[idx % 3]}
                    variant="portrait"
                    aspect="4/5"
                    rounded="top"
                  />
                  <div className="p-5 space-y-1">
                    <h3 className="type-card-title text-[#000000] truncate">{edu.name}</h3>
                    <p className="type-body-md text-[#545d68] truncate">{edu.title}</p>
                    <p className="type-ui-md text-[#545d68] line-clamp-2 pt-1">{edu.bio}</p>
                    <span className="inline-block pt-2 type-link-label text-[#000000]">View profile →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* 6. UPDATES */}
          <section id="section-updates" className="space-y-4 scroll-mt-32">
            <h2 className="type-heading-md text-[#000000]">Updates &amp; announcements</h2>
            <div className="space-y-3">
              {batch.updates.map((upd) => (
                <div key={upd.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#f0f2f9] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="px-2.5 py-0.5 rounded-[6px] bg-[#ffffff] border border-[#cccccc] type-ui-small text-[#000000]">
                      {upd.tag}
                    </span>
                    <h3 className="type-body-strong text-[#000000] pt-1">{upd.title}</h3>
                    <p className="type-ui-md text-[#545d68]">{upd.body}</p>
                  </div>
                  <span className="type-caption text-[#545d68] whitespace-nowrap">{upd.date}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 7. REVIEWS */}
          <section className="space-y-4">
            <h2 className="type-heading-md text-[#000000]">Learner reviews (Demo)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {batch.reviews.map((rev) => (
                <div key={rev.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] space-y-2">
                  <div className="flex justify-between">
                    <span className="type-body-strong text-[#000000]">{rev.studentName}</span>
                    <span className="type-ui-small">{rev.rating}.0 ★</span>
                  </div>
                  <p className="type-ui-md text-[#545d68]">{rev.comment}</p>
                  <p className="type-caption text-[#545d68]">{rev.cohort} • {rev.date}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT STICKY WHITE PRICE CARD */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[calc(var(--nav-height)+16px)]">
          <div className="rounded-[16px] border border-[#000000] p-6 bg-[#ffffff] space-y-5">
            <div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="type-heading-lg text-[#000000]">{formatINR(batch.price)}</span>
                <span className="type-body-md text-[#696969] line-through">{formatINR(batch.mrp)}</span>
                <span className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] text-[#000000] type-ui-small">
                  {batch.discountPercent}% off
                </span>
              </div>
              <p className="type-caption text-[#545d68] mt-1">+ 18% GST calculated at checkout</p>
            </div>

            <div className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-2 type-ui-md">
              <div className="flex justify-between">
                <span className="text-[#545d68] inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#000000]" aria-hidden="true" />
                  Starts
                </span>
                <span className="font-bold text-[#000000]">{batch.startDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#545d68] inline-flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#000000]" aria-hidden="true" />
                  Validity
                </span>
                <span className="font-bold text-[#000000]">{batch.validity}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button type="button" onClick={handleBuyNow} className="button-primary w-full">
                {isEnrolled ? 'Open study area' : 'Buy now'}
              </button>
              {!isEnrolled && (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="button-outlined w-full inline-flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>{addedFeedback ? 'Added to cart' : 'Add to cart'}</span>
                </button>
              )}
            </div>

            <div className="p-3 rounded-[8px] bg-[#f0f2f9] type-caption text-[#000000]">
              Apply coupon <strong>YUKTI10</strong> or <strong>FIRST500</strong> at checkout.
            </div>

            <div className="space-y-2 pt-2 border-t border-[#cccccc]">
              <button
                type="button"
                onClick={() => {
                  const first = batch.demoLectures[0];
                  if (first) {
                    setActiveDemo(first);
                    setDemoPlaying(true);
                  }
                }}
                className="w-full py-1.5 flex items-center justify-between type-link-label text-[#000000] hover:underline cursor-pointer"
              >
                <span>Free demo lecture →</span>
              </button>
              <button
                type="button"
                onClick={() => openCounsellorModal(batch.title)}
                className="w-full py-1.5 flex items-center justify-between type-link-label text-[#000000] hover:underline cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  Talk to a counsellor →
                </span>
              </button>
            </div>

            <p className="inline-flex items-start gap-2 type-caption text-[#545d68] pt-2 border-t border-[#cccccc]">
              <ShieldCheck className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Pay only on the official Yukti IAS site. {batch.refundPolicy}</span>
            </p>
          </div>
        </aside>
      </div>

      {/* COMPARISON TABLE ON CANVAS-SOFT WITH 1PX INK RULES */}
      {comparePeer && (
        <section className="bg-[#f0f2f9] py-14 lg:py-20 border-y border-[#cccccc]">
          <div className="container-page space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="type-heading-md text-[#000000]">Which batch is right for you?</h2>
                <p className="type-body-md text-[#545d68]">Side-by-side comparison across deliverables.</p>
              </div>
              <Link
                to={`/compare?a=${batch.id}&b=${comparePeer.id}`}
                className="button-capsule-outlined inline-flex items-center gap-2 self-start sm:self-auto"
              >
                <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                <span>Full compare view</span>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="peer-compare-select" className="type-body-strong text-[#000000]">
                Compare with:
              </label>
              <select
                id="peer-compare-select"
                value={comparePeer.id}
                onChange={(e) => setComparePeerId(e.target.value)}
                className="input-plain px-3.5 py-2 max-w-xs"
              >
                {peerCandidates.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-[16px] border border-[#000000] overflow-x-auto bg-[#ffffff]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#000000] bg-[#ffffff] type-body-strong">
                    <th className="py-3.5 px-4 w-1/4">Feature</th>
                    <th className="py-3.5 px-4">{batch.title}</th>
                    <th className="py-3.5 px-4">{comparePeer.title}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#000000] type-body-md">
                  <tr>
                    <td className="py-3 px-4 text-[#545d68]">Live classes</td>
                    <td className="py-3 px-4">{batch.compareSpecs.liveClasses}</td>
                    <td className="py-3 px-4">{comparePeer.compareSpecs.liveClasses}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-[#545d68]">Tests</td>
                    <td className="py-3 px-4">{batch.compareSpecs.tests}</td>
                    <td className="py-3 px-4">{comparePeer.compareSpecs.tests}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-[#545d68]">Notes &amp; DPPs</td>
                    <td className="py-3 px-4">{batch.compareSpecs.notes}</td>
                    <td className="py-3 px-4">{comparePeer.compareSpecs.notes}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-[#545d68]">Doubt support</td>
                    <td className="py-3 px-4">{batch.compareSpecs.doubtSupport}</td>
                    <td className="py-3 px-4">{comparePeer.compareSpecs.doubtSupport}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-[#545d68]">Price</td>
                    <td className="py-3 px-4 font-bold">{formatINR(batch.price)}</td>
                    <td className="py-3 px-4 font-bold">{formatINR(comparePeer.price)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* FAQ ON WHITE */}
      <section id="section-faqs" className="bg-[#ffffff] py-14 lg:py-20 scroll-mt-32">
        <div className="container-page max-w-[880px]">
          <h2 className="type-heading-md text-[#000000] mb-6">Frequently asked questions</h2>
          <div className="border-t border-[#cccccc]">
            {batch.faqs.map((faq, idx) => {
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
                      className={`w-5 h-5 text-[#000000] shrink-0 transition-transform duration-[250ms] ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatedAccordionContent open={isOpen}>
                    <div className="pb-5 pr-6">
                      <p className="type-body-md text-[#545d68]">{faq.a}</p>
                    </div>
                  </AnimatedAccordionContent>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MOBILE STICKY BOTTOM BAR */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-[#ffffff] border-t border-[#000000] px-4 py-3 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="type-card-title text-[#000000]">{formatINR(batch.price)}</span>
            <span className="type-caption text-[#696969] line-through">{formatINR(batch.mrp)}</span>
          </div>
          <p className="type-caption text-[#545d68]">{batch.validity}</p>
        </div>
        <button type="button" onClick={handleBuyNow} className="button-primary !py-2.5 !px-6">
          {isEnrolled ? 'Open study' : 'Buy now'}
        </button>
      </div>

      {/* DEMO MODAL */}
      <AnimatePresence>
        {activeDemo && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeDemo.title}
            onClick={() => setActiveDemo(null)}
          >
            <m.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: MOTION_EASINGS.out }}
              className="w-full max-w-[720px] bg-[#ffffff] rounded-[16px] overflow-hidden border border-[#000000] shadow-mockup"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="p-4 border-b border-[#cccccc] flex items-center justify-between gap-4">
              <div>
                <p className="type-caption text-[#545d68]">
                  Free demo lecture • {activeDemo.educatorName}
                </p>
                <h3 className="type-body-strong text-[#000000]">{activeDemo.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDemo(null)}
                aria-label="Close demo video"
                className="w-10 h-10 rounded-full border border-[#cccccc] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-[16/9] bg-[#000000] text-[#ffffff] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
                  {activeDemo.subject} • {activeDemo.duration}
                </span>
                <span className="type-caption text-[#ffffff]">Demo preview</span>
              </div>
              <div className="text-center space-y-4 max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => setDemoPlaying((p) => !p)}
                  aria-label={demoPlaying ? 'Pause demo lecture' : 'Play demo lecture'}
                  className="w-16 h-16 rounded-full bg-[#ffffff] text-[#000000] inline-flex items-center justify-center cursor-pointer"
                >
                  {demoPlaying ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
                </button>
                <p className="type-body-md text-[#ffffff]">{activeDemo.summary}</p>
              </div>
              <div className="h-1.5 w-full bg-[#545d68] rounded-full overflow-hidden">
                <div className={`h-full bg-[#60cdff] ${demoPlaying ? 'w-1/3' : 'w-1/6'}`} />
              </div>
            </div>
          </m.div>
        </m.div>
      )}
      </AnimatePresence>
    </div>
  );
}
