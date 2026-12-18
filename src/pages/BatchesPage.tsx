import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ArrowLeftRight, Filter, RotateCcw, Search, X } from 'lucide-react';
import { BatchCard } from '../components/BatchCard';
import { FloatingIllustration, MaskLineReveal } from '../components/MotionPrimitives';
import { PhotoCard } from '../components/PhotoCard';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

const STAGES = ['All', 'Foundation', 'Prelims', 'Mains', 'CSAT', 'GS', 'Optional', 'Current affairs'] as const;
const LANGUAGES = ['All', 'English', 'Hindi', 'Hindi+English'] as const;
const MODES = ['All', 'Live + Recorded', 'Live', 'Recorded'] as const;
const PRICE_BANDS = [
  { id: 'all', label: 'Any price' },
  { id: 'under2k', label: 'Under ₹2,000' },
  { id: '2kto5k', label: '₹2,000 – ₹5,000' },
  { id: 'above5k', label: 'Above ₹5,000' },
] as const;

export function BatchesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const batches = useMarketplaceStore((s) => s.batches);
  const educators = useMarketplaceStore((s) => s.educators);

  const [query, setQuery] = useState('');
  const stage = searchParams.get('stage') || 'All';
  const language = searchParams.get('language') || 'All';
  const setStage = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val === 'All') next.delete('stage');
    else next.set('stage', val);
    setSearchParams(next);
  };
  const setLanguage = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val === 'All') next.delete('language');
    else next.set('language', val);
    setSearchParams(next);
  };
  const [mode, setMode] = useState<string>('All');
  const [priceBand, setPriceBand] = useState<string>('all');
  const [educatorId, setEducatorId] = useState<string>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [startFilter, setStartFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('recommended');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const approvedBatches = useMemo(
    () => batches.filter((b) => b.status === 'approved'),
    [batches]
  );

  const subjects = useMemo(
    () => ['All', ...Array.from(new Set(approvedBatches.map((b) => b.subject)))],
    [approvedBatches]
  );

  const filteredBatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = approvedBatches.filter((b) => {
      if (stage !== 'All' && b.stage !== stage) return false;
      if (language !== 'All') {
        if (language === 'Hindi' && b.language === 'English') return false;
        if (language === 'English' && b.language === 'Hindi') return false;
        if (language === 'Hindi+English' && b.language !== 'Hindi+English') return false;
      }
      if (mode !== 'All' && b.mode !== mode) return false;
      if (educatorId !== 'All' && b.educatorId !== educatorId && !b.educatorIds.includes(educatorId)) {
        return false;
      }
      if (subjectFilter !== 'All' && b.subject !== subjectFilter) return false;
      if (startFilter === 'jan' && !b.startDate.includes('Jan')) return false;
      if (startFilter === 'feb' && !b.startDate.includes('Feb')) return false;
      if (startFilter === 'instant' && !b.startDate.includes('Instant') && !b.startDate.includes('Daily')) {
        return false;
      }
      if (priceBand === 'under2k' && b.price >= 2000) return false;
      if (priceBand === '2kto5k' && (b.price < 2000 || b.price > 5000)) return false;
      if (priceBand === 'above5k' && b.price <= 5000) return false;

      if (q) {
        const eduName = educators.find((e) => e.id === b.educatorId)?.name ?? '';
        const haystack = `${b.title} ${b.subtitle} ${b.subject} ${b.categoryTag} ${b.instituteName} ${eduName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'popular') return b.enrolledCount - a.enrolledCount;
      return Number(b.featured) - Number(a.featured) || b.enrolledCount - a.enrolledCount;
    });
  }, [
    approvedBatches,
    educators,
    query,
    stage,
    language,
    mode,
    educatorId,
    subjectFilter,
    startFilter,
    priceBand,
    sortBy,
  ]);

  const resetFilters = () => {
    setQuery('');
    setMode('All');
    setPriceBand('all');
    setEducatorId('All');
    setSubjectFilter('All');
    setStartFilter('All');
    setSearchParams({});
  };

  const toggleCompare = (batchId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(batchId)) return prev.filter((id) => id !== batchId);
      if (prev.length >= 2) return [prev[1], batchId];
      return [...prev, batchId];
    });
  };

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="type-body-strong text-[#000000]">Filters</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1.5 type-caption text-[#000000] underline font-bold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      <div className="space-y-2">
        <p className="type-ui-small uppercase text-[#545d68]">Exam stage</p>
        <div className="flex flex-wrap gap-2">
          {STAGES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStage(item)}
              className={`chip-link px-3 py-1.5 border ${
                stage === item
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                  : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:bg-[#ffffff]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="type-ui-small uppercase text-[#545d68]">Language</p>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setLanguage(item)}
              className={`chip-link px-3 py-1.5 border ${
                language === item
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                  : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:bg-[#ffffff]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="type-ui-small uppercase text-[#545d68]">Mode</p>
        <div className="flex flex-wrap gap-2">
          {MODES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={`chip-link px-3 py-1.5 border ${
                mode === item
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                  : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:bg-[#ffffff]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="filter-subject" className="block type-ui-small uppercase text-[#545d68]">
          Subject
        </label>
        <select
          id="filter-subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="input-plain w-full px-3 py-2"
        >
          {subjects.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label htmlFor="filter-educator" className="block type-ui-small uppercase text-[#545d68]">
          Educator
        </label>
        <select
          id="filter-educator"
          value={educatorId}
          onChange={(e) => setEducatorId(e.target.value)}
          className="input-plain w-full px-3 py-2"
        >
          <option value="All">All educators</option>
          {educators.map((edu) => (
            <option key={edu.id} value={edu.id}>
              {edu.name} ({edu.institute})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <p className="type-ui-small uppercase text-[#545d68]">Price range</p>
        <div className="space-y-1.5">
          {PRICE_BANDS.map((band) => (
            <label key={band.id} className="flex items-center gap-2.5 type-ui-md text-[#000000] cursor-pointer py-1">
              <input
                type="radio"
                name="priceBand"
                checked={priceBand === band.id}
                onChange={() => setPriceBand(band.id)}
                className="accent-[#000000] w-4 h-4"
              />
              <span>{band.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="filter-start" className="block type-ui-small uppercase text-[#545d68]">
          Start date
        </label>
        <select
          id="filter-start"
          value={startFilter}
          onChange={(e) => setStartFilter(e.target.value)}
          className="input-plain w-full px-3 py-2"
        >
          <option value="All">Any start date</option>
          <option value="instant">Instant / Daily Live</option>
          <option value="jan">Starts Jan 2027</option>
          <option value="feb">Starts Feb 2027</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="bg-[#f0f2f9] min-h-[calc(100vh-64px)]">
      {/* SKY PAGE HEADER BAND */}
      <section className="bg-[#60cdff] text-[#000000] pt-14 pb-16 lg:pt-20 lg:pb-20 border-b border-[#000000]">
        <div className="container-page flex flex-col md:flex-row md:items-baseline justify-between gap-4">
          <div className="space-y-2">
            <h1 className="type-heading-xl text-[#000000]">Explore UPSC batches</h1>
            <p className="type-body-lg text-[#000000] max-w-2xl">
              Compare live and recorded cohorts across independent educators.
            </p>
          </div>
          <Link
            to="/compare"
            className="button-capsule-outlined inline-flex items-center gap-2 self-start md:self-auto shrink-0"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>Compare batches</span>
          </Link>
        </div>
      </section>

      {/* OVERLAPPING WHITE SEARCH CARD */}
      <div className="container-page -mt-8 relative z-10">
        <div className="bg-[#ffffff] rounded-[16px] border border-[#000000] p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-mockup">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#545d68] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by batch, GS paper, optional, or educator..."
              aria-label="Search batches"
              className="input-plain w-full pl-10 pr-4 py-2.5"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden button-capsule-outlined !py-2.5 !px-4 inline-flex items-center gap-2"
            >
              <Filter className="w-4 h-4" aria-hidden="true" />
              <span>Filters</span>
            </button>

            <label htmlFor="sort-batches" className="sr-only">
              Sort batches
            </label>
            <select
              id="sort-batches"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-plain px-3.5 py-2.5 min-w-[180px]"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="popular">Sort: Most enrolled</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
              <option value="rating">Highest rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* STICKY FILTER BAR ON WHITE WITH SILVER BOTTOM RULE */}
      <div className="sticky top-[var(--nav-height)] z-20 bg-[#ffffff] border-b border-[#cccccc] mt-6 py-3">
        <div className="container-page flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {STAGES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStage(item)}
                className={`chip-link px-3.5 py-1.5 border whitespace-nowrap ${
                  stage === item
                    ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                    : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:bg-[#ffffff]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <p className="hidden sm:block type-ui-md text-[#545d68] whitespace-nowrap">
            Showing{' '}
            <m.strong
              key={filteredBatches.length}
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASINGS.out }}
              className="text-[#000000] inline-block"
            >
              {filteredBatches.length}
            </m.strong>{' '}
            of <strong className="text-[#000000]">{approvedBatches.length}</strong> batches
          </p>
        </div>
      </div>

      {/* CANVAS-SOFT RESULTS AREA */}
      <section className="py-10 lg:py-14">
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Filters White Card */}
          <aside className="hidden lg:block lg:col-span-3 rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff]">
            {FilterPanel}
          </aside>

          {/* Batch Cards Grid */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between">
              <p className="sm:hidden type-ui-md text-[#545d68]">
                Showing <strong className="text-[#000000]">{filteredBatches.length}</strong> of{' '}
                <strong className="text-[#000000]">{approvedBatches.length}</strong> batches
              </p>

              {compareIds.length > 0 && (
                <div className="flex items-center gap-3 ml-auto">
                  <span className="type-caption text-[#545d68]">
                    {compareIds.length}/2 selected
                  </span>
                  <Link
                    to={`/compare?a=${compareIds[0]}${compareIds[1] ? `&b=${compareIds[1]}` : ''}`}
                    className="button-capsule !py-2 !px-4 text-[14px] inline-flex items-center gap-1.5"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Compare now</span>
                  </Link>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {filteredBatches.length === 0 ? (
                <m.div
                  key="empty-batches"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: MOTION_DURATIONS.normal }}
                  className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-10 text-center space-y-5"
                >
                  <FloatingIllustration className="max-w-[240px] mx-auto">
                    <PhotoCard
                      src="/images/empty-doubts.webp"
                      alt="No matching batches"
                      surface="sky"
                      aspect="4/3"
                      rounded="all"
                    />
                  </FloatingIllustration>
                  <MaskLineReveal>
                    <h2 className="type-heading-md text-[#000000]">No batches match these filters</h2>
                  </MaskLineReveal>
                  <p className="type-body-md text-[#545d68] max-w-md mx-auto">
                    Try clearing one or more filters or switching the language toggle to see all active UPSC cohorts.
                  </p>
                  <button type="button" onClick={resetFilters} className="button-capsule">
                    Clear all filters
                  </button>
                </m.div>
              ) : (
                <m.div
                  key="batches-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: MOTION_DURATIONS.fast }}
                  className="grid grid-cols-1 min-[752px]:grid-cols-2 min-[1152px]:grid-cols-3 gap-8 auto-rows-fr"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredBatches.map((batch) => (
                      <m.div
                        key={batch.id}
                        layout={!shouldReduceMotion}
                        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: MOTION_EASINGS.out }}
                        className="h-full"
                      >
                        <BatchCard
                          batch={batch}
                          educator={educators.find((e) => e.id === batch.educatorId)}
                          showCompareToggle
                          isCompared={compareIds.includes(batch.id)}
                          onToggleCompare={toggleCompare}
                        />
                      </m.div>
                    ))}
                  </AnimatePresence>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 flex justify-end lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filter batches"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <m.div
              initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              animate={{ x: '0%', opacity: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: MOTION_DURATIONS.normal, ease: MOTION_EASINGS.out }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#ffffff] h-full overflow-y-auto p-6 space-y-6"
            >
            <div className="flex items-center justify-between pb-3 border-b border-[#cccccc]">
              <span className="type-body-strong text-[#000000]">Filter batches</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-10 h-10 rounded-full border border-[#cccccc] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="button-primary w-full"
            >
              Show {filteredBatches.length} batches
            </button>
          </m.div>
        </m.div>
      )}
      </AnimatePresence>
    </div>
  );
}
