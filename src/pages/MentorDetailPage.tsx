import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, Star, Users } from 'lucide-react';
import { PhotoCard } from '../components/PhotoCard';
import { formatINR } from '../lib/format';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import type { MentorshipTier, SurfaceColor } from '../types';

const TOP_SURFACE: Record<SurfaceColor, string> = {
  sky: 'surface-sky border-b border-[#000000]',
  royal: 'surface-royal border-b border-[#000000]',
  black: 'surface-black border-b border-[#000000]',
  'soft-cloud': 'surface-soft-cloud border-b border-[#cccccc]',
};

export function MentorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const mentors = useMarketplaceStore((s) => s.mentors);
  const takenSlotIds = useMarketplaceStore((s) => s.takenSlotIds);
  const user = useMarketplaceStore((s) => s.user);
  const setCheckoutItem = useMarketplaceStore((s) => s.setCheckoutItem);
  const openLoginModal = useMarketplaceStore((s) => s.openLoginModal);

  const mentor = useMemo(
    () => mentors.find((m) => m.slug === id || m.id === id),
    [mentors, id]
  );

  const [tier, setTier] = useState<MentorshipTier>('Quarterly');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    mentor?.availableSlots.find((s) => !takenSlotIds.includes(s.id))?.id ?? ''
  );

  if (!mentor) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="type-heading-lg text-[#000000]">Mentor not found</h1>
        <Link to="/mentorship" className="button-primary inline-flex items-center">
          Back to mentorship
        </Link>
      </div>
    );
  }

  const surface: SurfaceColor = mentor.surface ?? 'soft-cloud';
  const isDarkSurface = surface === 'royal' || surface === 'black';

  const price = mentor.pricing[tier];
  const mrp = Math.round(price * 1.25);
  const selectedSlot = mentor.availableSlots.find((s) => s.id === selectedSlotId);

  const handleBookNow = () => {
    setCheckoutItem({
      id: `mentor-${mentor.id}-${tier}`,
      type: 'mentorship',
      itemId: mentor.id,
      title: `${mentor.name} — ${tier} Mentorship`,
      subtitle: `${mentor.programTypes[0]} • ${mentor.languages.join('/')}`,
      thumbnail: mentor.portrait,
      price,
      mrp,
      educatorOrMentorName: mentor.name,
      tier,
      slotId: selectedSlot?.id ?? 'slot-flex',
      slotLabel: selectedSlot
        ? `${selectedSlot.dateLabel} • ${selectedSlot.timeLabel}`
        : 'Flexible onboarding slot',
    });
    if (!user.signedIn) openLoginModal('/checkout');
    else navigate('/checkout');
  };

  return (
    <div className="bg-[#ffffff]">
      {/* TOP BAND IN MENTOR'S BACKDROP COLOUR */}
      <section className={`${TOP_SURFACE[surface]} py-8 sm:py-12`}>
        <div className="container-page space-y-6">
          <Link
            to="/mentorship"
            className={`inline-flex items-center gap-2 type-ui-md font-bold ${isDarkSurface ? 'text-[#60cdff]' : 'text-[#000000]'} hover:underline`}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Mentorship directory</span>
          </Link>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="w-40 shrink-0">
              <PhotoCard
                src={mentor.portrait}
                alt={mentor.name}
                surface={surface}
                variant="portrait"
                aspect="4/5"
                rounded="all"
                className="border border-[#000000]"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
                  {mentor.optionalSubject} Optional
                </span>
                <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
                  {mentor.languages.join(' / ')}
                </span>
              </div>

              <h1 className={`type-heading-lg ${isDarkSurface ? 'text-[#ffffff]' : 'text-[#000000]'}`}>
                {mentor.name}
              </h1>
              <p className={`type-body-lg ${isDarkSurface ? 'text-[#60cdff]' : 'text-[#000000]'}`}>
                {mentor.role}
              </p>

              <div className={`flex flex-wrap items-center gap-5 pt-1 type-ui-md ${isDarkSurface ? 'text-[#ffffff]' : 'text-[#000000]'}`}>
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                  {mentor.rating.toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  {mentor.menteesCount} mentees guided
                </span>
                <span>{mentor.experienceSummary}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BODY + BOOKING CARD */}
      <div className="container-page py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
            <h2 className="type-heading-md text-[#000000]">Mentorship approach</h2>
            <p className="type-body-md text-[#545d68]">{mentor.bio}</p>

            <div className="pt-2 space-y-2">
              <p className="type-body-strong text-[#000000]">Tracks covered</p>
              <div className="flex flex-wrap gap-2">
                {mentor.programTypes.map((p) => (
                  <span key={p} className="px-3 py-1.5 rounded-[4px] bg-[#f0f2f9] border border-[#cccccc] type-ui-small">
                    {p}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#cccccc] space-y-2">
              <p className="type-body-strong text-[#000000]">Key coaching milestones</p>
              <ul className="space-y-2">
                {mentor.achievements.map((ach) => (
                  <li key={ach} className="flex items-start gap-2 type-body-md text-[#545d68]">
                    <CheckCircle2 className="w-4 h-4 text-[#000000] shrink-0 mt-1" aria-hidden="true" />
                    <span>{ach}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-[calc(var(--nav-height)+16px)]">
          <div className="rounded-[16px] border border-[#000000] p-6 bg-[#ffffff] space-y-6">
            <div>
              <h2 className="type-heading-md text-[#000000]">Select plan &amp; slot</h2>
              <p className="type-caption text-[#545d68] mt-1">
                Checkout uses the same unified Yukti IAS payment flow.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['Monthly', 'Quarterly', 'Until-exam'] as MentorshipTier[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTier(t)}
                  className={`p-3 rounded-[4px] border text-left cursor-pointer ${
                    tier === t
                      ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                      : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                  }`}
                >
                  <p className="type-caption font-bold">{t}</p>
                  <p className="type-body-strong mt-0.5">{formatINR(mentor.pricing[t])}</p>
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              <p className="type-body-strong text-[#000000] inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Available onboarding slots</span>
              </p>
              <div className="space-y-2">
                {mentor.availableSlots.map((slot) => {
                  const isTaken = takenSlotIds.includes(slot.id);
                  const isSelected = selectedSlotId === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={isTaken}
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`w-full p-3.5 rounded-[4px] border flex items-center justify-between text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-[#f0f2f9] border-[#000000] ring-2 ring-[#000000]'
                          : 'bg-[#ffffff] border-[#cccccc] hover:bg-[#f0f2f9]'
                      }`}
                    >
                      <div>
                        <p className="type-body-strong text-[#000000]">{slot.dateLabel}</p>
                        <p className="type-caption text-[#545d68] inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {slot.timeLabel}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] border border-[#cccccc] type-ui-small">
                        {isTaken ? 'Booked' : isSelected ? 'Selected' : 'Available'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#cccccc] flex items-baseline justify-between">
              <span className="type-body-md text-[#545d68]">Plan total</span>
              <div className="flex items-baseline gap-2">
                <span className="type-heading-md text-[#000000]">{formatINR(price)}</span>
                <span className="type-caption text-[#696969] line-through">{formatINR(mrp)}</span>
              </div>
            </div>

            <button type="button" onClick={handleBookNow} className="button-primary w-full">
              Book slot &amp; checkout
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
