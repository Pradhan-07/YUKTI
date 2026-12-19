import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Share2, Star, UserPlus } from 'lucide-react';
import { BatchCard } from '../components/BatchCard';
import { CountUpNumber, MaskLineReveal, SubtleReveal } from '../components/MotionPrimitives';
import { PhotoCard } from '../components/PhotoCard';
import { SEOHead } from '../components/SEOHead';
import { VideoPlayer } from '../components/VideoPlayer';
import { useToast } from '../lib/toastContext';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import type { SurfaceColor } from '../types';

const SURFACE_CLASS: Record<SurfaceColor, string> = {
  sky: 'bg-[#60cdff] text-[#000000] border-b border-[#000000]',
  royal: 'bg-[#002991] text-[#ffffff] border-b border-[#000000]',
  black: 'bg-[#000000] text-[#ffffff] border-b border-[#000000]',
  'soft-cloud': 'bg-[#f0f2f9] text-[#000000] border-b border-[#cccccc]',
};

export function EducatorProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const { pushToast } = useToast();
  const educators = useMarketplaceStore((s) => s.educators);
  const mentors = useMarketplaceStore((s) => s.mentors);
  const batches = useMarketplaceStore((s) => s.batches);

  const [following, setFollowing] = useState(false);

  const educator = useMemo(
    () =>
      educators.find(
        (e) =>
          e.id === slug ||
          e.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug
      ) ?? educators[0],
    [educators, slug]
  );

  const matchingMentor = useMemo(
    () => mentors.find((m) => m.name === educator?.name),
    [mentors, educator]
  );

  const eduBatches = useMemo(
    () => batches.filter((b) => b.status === 'approved' && (b.educatorId === educator?.id || b.educatorIds.includes(educator?.id ?? ''))),
    [batches, educator]
  );

  if (!educator) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="type-heading-lg text-[#000000]">Educator not found</h1>
        <Link to="/batches" className="button-primary inline-flex items-center">Browse batches</Link>
      </div>
    );
  }

  const idx = educators.findIndex((e) => e.id === educator.id);
  const surface: SurfaceColor = (['sky', 'royal', 'soft-cloud', 'black'] as const)[Math.max(0, idx) % 4];
  const isDark = surface === 'royal' || surface === 'black';

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
    pushToast({ title: 'Profile link copied', description: educator.name });
  };

  return (
    <div>
      <SEOHead
        title={`${educator.name} — Educator Profile | Yukti IAS`}
        description={educator.bio}
        canonical={`/educators/${slug ?? educator.id}`}
      />

      {/* Top Band in Educator's Backdrop Colour */}
      <section className={`${SURFACE_CLASS[surface]} py-12 lg:py-16`}>
        <div className="container-page grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4">
            <PhotoCard
              src={educator.portrait}
              alt={educator.name}
              surface={surface}
              variant="portrait"
              aspect="4/5"
              rounded="all"
            />
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] border border-[#000000] type-ui-small">
                {educator.institute}
              </span>
              <span className="px-3 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] border border-[#000000] type-ui-small">
                Verified Educator (Demo)
              </span>
            </div>

            <MaskLineReveal immediate>
              <h1 className={`type-heading-xl ${isDark ? 'text-[#ffffff]' : 'text-[#000000]'}`}>
                {educator.name}
              </h1>
            </MaskLineReveal>

            <p className={`type-body-lg ${isDark ? 'text-[#60cdff]' : 'text-[#000000]'}`}>
              {educator.title} • {educator.specialties.join(', ')}
            </p>

            <div className={`flex flex-wrap items-center gap-4 type-ui-md ${isDark ? 'text-[#ffffff]' : 'text-[#000000]'}`}>
              <span className="inline-flex items-center gap-1 font-bold">
                <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                {educator.rating.toFixed(1)} rating
              </span>
              <span>• {educator.experienceYears}+ years teaching</span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setFollowing((f) => !f);
                  pushToast({ title: following ? `Unfollowed ${educator.name}` : `Following ${educator.name}` });
                }}
                className={`${isDark ? 'button-capsule-white' : 'button-outlined'} !py-2.5 !px-5 inline-flex items-center gap-2`}
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>{following ? 'Following' : 'Follow'}</span>
              </button>

              {matchingMentor && (
                <Link
                  to={`/mentorship/${matchingMentor.slug}`}
                  className={`${isDark ? 'button-primary-on-dark' : 'button-primary'} !py-2.5 !px-6 inline-flex items-center gap-2`}
                >
                  <span>Book mentorship</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}

              <button
                type="button"
                onClick={handleShare}
                className={`${isDark ? 'button-capsule-white' : 'button-capsule-outlined'} !py-2.5 !px-4 inline-flex items-center gap-2`}
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stat Tiles + Intro Video */}
      <section className="bg-[#f0f2f9] py-14">
        <div className="container-page space-y-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-[16px] bg-[#002991] text-[#ffffff] p-5 space-y-1">
              <p className="type-ui-small uppercase text-[#60cdff]">Students taught</p>
              <p className="type-heading-lg text-[#ffffff]"><CountUpNumber value={18400} suffix="+" /></p>
            </div>
            <div className="rounded-[16px] bg-[#ffffff] border border-[#cccccc] p-5 space-y-1">
              <p className="type-ui-small uppercase text-[#545d68]">Active batches</p>
              <p className="type-heading-lg text-[#000000]"><CountUpNumber value={eduBatches.length} /></p>
            </div>
            <div className="rounded-[16px] bg-[#ffffff] border border-[#cccccc] p-5 space-y-1">
              <p className="type-ui-small uppercase text-[#545d68]">Years teaching</p>
              <p className="type-heading-lg text-[#000000]"><CountUpNumber value={educator.experienceYears} suffix=" yrs" /></p>
            </div>
            <div className="rounded-[16px] bg-[#ffffff] border border-[#cccccc] p-5 space-y-1">
              <p className="type-ui-small uppercase text-[#545d68]">Copies evaluated</p>
              <p className="type-heading-lg text-[#000000]"><CountUpNumber value={6200} suffix="+" /></p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="type-heading-md text-[#000000]">Educator intro clip</h2>
              <VideoPlayer
                poster="/images/hero-illustration.webp"
                title={`${educator.name} intro`}
                surface={surface}
                aiTag="AI-generated sample, replace with real intro"
                captions={[`Hello, I am ${educator.name}. Let us build clarity in ${educator.specialties[0] ?? 'UPSC'}.`]}
              />
            </div>

            <div className="lg:col-span-6 rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-6 space-y-4">
              <h2 className="type-heading-md text-[#000000]">About &amp; Teaching Approach</h2>
              <p className="type-body-md text-[#545d68]">{educator.bio}</p>
              <div className="space-y-2 pt-2">
                <p className="type-body-strong text-[#000000]">Subjects &amp; Languages</p>
                <div className="flex flex-wrap gap-2">
                  {educator.specialties.map((s) => (
                    <span key={s} className="px-3 py-1 rounded-[4px] bg-[#f0f2f9] border border-[#cccccc] type-caption font-bold text-[#000000]">
                      {s}
                    </span>
                  ))}
                  <span className="px-3 py-1 rounded-[4px] bg-[#000000] text-[#ffffff] type-caption font-bold">
                    Hindi + English
                  </span>
                </div>
              </div>
              <div className="space-y-2 pt-2 border-t border-[#cccccc]">
                <p className="type-body-strong text-[#000000]">7-Day Availability (Demo)</p>
                <div className="flex flex-wrap gap-2">
                  {['Mon 6 PM', 'Tue 6 PM', 'Thu 7 PM', 'Sat 11 AM'].map((slot) => (
                    <span key={slot} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#f0f2f9] type-caption text-[#000000]">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Batches by this Educator */}
      <section className="bg-[#ffffff] py-14">
        <div className="container-page space-y-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="type-heading-lg text-[#000000]">Batches by {educator.name}</h2>
            <Link to="/batches" className="type-link-label text-[#000000] hover:underline">
              All batches →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {eduBatches.map((b, i) => (
              <SubtleReveal key={b.id} delay={i * 0.06} className="h-full">
                <BatchCard batch={b} educator={educator} />
              </SubtleReveal>
            ))}
          </div>

          <div className="rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#000000]" aria-hidden="true" />
              <p className="type-body-md text-[#000000]">
                Free strategy notes &amp; PYQ walkthroughs available in the <Link to="/free" className="underline font-bold">Free Resources Hub</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
