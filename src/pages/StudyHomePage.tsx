import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Calendar,
  FileCheck2,
  Flame,
  Gift,
  HelpCircle,
  Newspaper,
  PenLine,
  Play,
  Radio,
  Users,
} from 'lucide-react';
import {
  AnimatedProgressBar,
  AnimatedProgressRing,
  SubtleReveal,
} from '../components/MotionPrimitives';
import { PhotoCard } from '../components/PhotoCard';
import { BrandSpinner } from '../components/YuktiLogo';
import { initialExtraData } from '../data';
import { getLecturesForBatch } from '../lib/studyHelpers';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function StudyHomePage() {
  const user = useMarketplaceStore((s) => s.user);
  const authChecking = useMarketplaceStore((s) => s.authChecking);
  const authError = useMarketplaceStore((s) => s.authError);
  const batches = useMarketplaceStore((s) => s.batches);
  const enrolledBatchIds = useMarketplaceStore((s) => s.enrolledBatchIds);
  const wishlistIds = useMarketplaceStore((s) => s.wishlistIds);
  const completedLectureIds = useMarketplaceStore((s) => s.completedLectureIds);
  const plannerConfig = useMarketplaceStore((s) => s.plannerConfig);
  const plannerTasks = useMarketplaceStore((s) => s.plannerTasks);
  const bookedSessions = useMarketplaceStore((s) => s.bookedSessions);
  const openLoginModal = useMarketplaceStore((s) => s.openLoginModal);
  const signInWithPhone = useMarketplaceStore((s) => s.signInWithPhone);

  const enrolledBatches = useMemo(
    () => batches.filter((b) => enrolledBatchIds.includes(b.id)),
    [batches, enrolledBatchIds]
  );

  const recommendedBatches = useMemo(
    () => batches.filter((b) => b.status === 'approved' && !enrolledBatchIds.includes(b.id)).slice(0, 3),
    [batches, enrolledBatchIds]
  );

  const resumeTarget = useMemo(() => {
    const firstBatch = enrolledBatches[0];
    if (!firstBatch) return null;
    const lecs = getLecturesForBatch(firstBatch);
    const nextLec = lecs.find((l) => !completedLectureIds.includes(l.id)) ?? lecs[0];
    return nextLec ? { batch: firstBatch, lecture: nextLec } : null;
  }, [enrolledBatches, completedLectureIds]);

  const todaysClasses = useMemo(() => {
    const rows: Array<{
      batchId: string;
      batchTitle: string;
      lectureId: string;
      title: string;
      subject: string;
      educator: string;
      timeLabel: string;
    }> = [];
    for (const batch of enrolledBatches) {
      for (const lec of getLecturesForBatch(batch)) {
        if (lec.isToday) {
          rows.push({
            batchId: batch.id,
            batchTitle: batch.title,
            lectureId: lec.id,
            title: lec.title,
            subject: lec.subject,
            educator: lec.educator,
            timeLabel: lec.timeLabel || '06:00 PM',
          });
        }
      }
    }
    return rows;
  }, [enrolledBatches]);

  const todayCA = initialExtraData.currentAffairs[0];
  const plannerDone = plannerTasks.filter((t) => t.done).length;

  if (authChecking) {
    return (
      <div className="bg-[#f0f2f9] min-h-[calc(100vh-64px)] flex flex-col items-center justify-center gap-3 p-6">
        <BrandSpinner />
        <p className="type-ui-md text-[#545d68]">Signing you in…</p>
      </div>
    );
  }

  if (!user.signedIn) {
    return (
      <div className="bg-[#f0f2f9] min-h-[calc(100vh-64px)]">
        <section className="bg-[#60cdff] text-[#000000] py-12 sm:py-16 border-b border-[#cccccc]">
          <div className="container-page max-w-[920px] space-y-5">
            <span className="inline-block px-2.5 py-1 rounded-[6px] bg-[#000000] text-[#ffffff] type-ui-small">
              Study Workspace
            </span>
            <h1 className="type-heading-xl text-[#000000]">
              Sign in to view your personalized workspace
            </h1>
            <p className="type-body-lg text-[#000000] max-w-[640px]">
              Log in with Google or mobile OTP to access your enrolled batches, live classes, timestamped notes, and study planner.
            </p>
            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-[4px] bg-[#f0f2f9] border border-[#000000]/25 text-[#000000] type-ui-md max-w-[640px]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openLoginModal('/study')}
                className="button-primary"
              >
                Sign in / Continue with Google
              </button>
              <button
                type="button"
                onClick={() =>
                  signInWithPhone({
                    phone: '9876543210',
                    role: 'student',
                    name: 'Aarav Sharma (Demo)',
                  })
                }
                className="button-outlined"
              >
                Preview demo student
              </button>
            </div>
          </div>
        </section>

        {recommendedBatches.length > 0 && (
          <div className="container-page py-10 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="type-heading-md text-[#000000]">Popular batches</h2>
              <Link to="/batches" className="type-link-label text-[#000000] hover:underline">
                Browse catalog →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recommendedBatches.map((b) => (
                <div
                  key={b.id}
                  className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="type-caption text-[#545d68]">{b.categoryTag} • {b.language}</span>
                    <p className="type-body-strong text-[#000000] truncate">{b.title}</p>
                    <Link to={`/batches/${b.slug}`} className="type-caption text-[#000000] underline font-bold">
                      View batch →
                    </Link>
                  </div>
                  <img
                    src={b.thumbnail400 || b.image}
                    alt={b.title}
                    className="w-16 h-12 rounded-[6px] object-cover shrink-0"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#f0f2f9] min-h-[calc(100vh-64px)]">
      {/* SKY WELCOME BAND */}
      <section className="bg-[#60cdff] text-[#000000] py-10 sm:py-12 border-b border-[#cccccc]">
        <div className="container-page flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-[6px] bg-[#000000] text-[#ffffff] type-ui-small">
                {plannerConfig.streakDays}-day streak
              </span>
              <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
                UPSC {user.attemptYear} • {user.optionalSubject}
              </span>
              {user.email && (
                <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
                  {user.email}
                </span>
              )}
            </div>
            <h1 className="type-heading-lg text-[#000000]">
              Welcome back, {user.name.split(' ')[0]}
            </h1>
            <p className="type-body-md text-[#000000]">
              {plannerDone} of {plannerTasks.length} daily tasks done • {enrolledBatches.length} active batches
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/study/profile" className="button-outlined">
              Account &amp; preferences
            </Link>
            {resumeTarget && (
              <Link
                to={`/study/${resumeTarget.batch.id}/watch/${resumeTarget.lecture.id}`}
                className="button-primary inline-flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-[#ffffff]" aria-hidden="true" />
                <span>Resume lecture</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="container-page py-8 space-y-10">
        {/* QUICK STUDENT TOOLS */}
        <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'Onboarding', to: '/study/onboarding', icon: Flame },
            { label: 'Test Series', to: '/study/tests', icon: FileCheck2 },
            { label: 'Answer Writing', to: '/study/answer-writing', icon: PenLine },
            { label: 'Current Affairs', to: '/study/current-affairs', icon: Newspaper },
            { label: 'Mentorship', to: '/study/mentorship', icon: Users },
            { label: 'Wishlist (' + wishlistIds.length + ')', to: '/study/wishlist', icon: Bookmark },
            { label: 'Achievements', to: '/study/achievements', icon: Award },
            { label: 'Refer & Help', to: '/study/help', icon: HelpCircle },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                className="p-3.5 rounded-[12px] border border-[#cccccc] bg-[#ffffff] hover:bg-[#f0f2f9] flex flex-col items-start gap-2 transition-colors"
              >
                <Icon className="w-4 h-4 text-[#000000]" aria-hidden="true" />
                <span className="type-ui-small text-[#000000]">{tool.label}</span>
              </Link>
            );
          })}
        </section>

        {/* TODAY'S CLASSES + LIVE CLASSROOM */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="type-heading-md text-[#000000]">Today&apos;s classes</h2>
            <span className="type-caption text-[#545d68]">{todaysClasses.length} scheduled</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {todaysClasses.length === 0 ? (
              <div className="md:col-span-2 rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="type-body-strong text-[#000000]">No classes scheduled today</p>
                  <p className="type-ui-md text-[#545d68]">
                    Explore batches to enroll in live classes or open your daily study planner.
                  </p>
                </div>
                <Link to="/batches" className="button-outlined shrink-0">
                  Browse batches
                </Link>
              </div>
            ) : (
              todaysClasses.map((cls) => (
              <div
                key={cls.lectureId}
                className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-[6px] bg-[#000000] text-[#ffffff] type-ui-small">
                      {cls.subject}
                    </span>
                    <span className="type-caption text-[#545d68]">{cls.timeLabel} IST</span>
                  </div>
                  <h3 className="type-body-strong text-[#000000] text-[18px]">{cls.title}</h3>
                  <p className="type-ui-md text-[#545d68]">
                    {cls.batchTitle} • {cls.educator}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#cccccc]">
                  <Link
                    to={`/study/live/${cls.lectureId}`}
                    className="button-primary !py-2 !px-5 inline-flex items-center gap-1.5"
                  >
                    <Radio className="w-4 h-4" aria-hidden="true" />
                    <span>Join live room</span>
                  </Link>
                  <Link
                    to={`/study/${cls.batchId}/watch/${cls.lectureId}`}
                    className="button-outlined !py-2 !px-5 inline-flex items-center gap-1.5"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Watch VOD</span>
                  </Link>
                </div>
              </div>
              ))
            )}
          </div>
        </section>

        {/* CONTINUE LEARNING / MY BATCHES */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="type-heading-md text-[#000000]">My batches</h2>
            <Link to="/study/explore" className="type-link-label text-[#000000] hover:underline">
              Explore more →
            </Link>
          </div>

          {enrolledBatches.length === 0 ? (
            <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-8 text-center space-y-3">
              <p className="type-heading-md text-[#000000]">No enrolled batches yet</p>
              <p className="type-body-md text-[#545d68] max-w-md mx-auto">
                Your account is active. Pick a UPSC GS, Prelims, Mains, or Optional cohort to start learning.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link to="/batches" className="button-primary">
                  Explore batches
                </Link>
                <Link to="/mentorship" className="button-outlined">
                  Explore 1-on-1 mentorship
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolledBatches.map((batch, idx) => {
              const lectures = getLecturesForBatch(batch);
              const done = lectures.filter((l) => completedLectureIds.includes(l.id)).length;
              const pct = lectures.length ? Math.round((done / lectures.length) * 100) : 0;

              return (
                <SubtleReveal key={batch.id} delay={idx * 0.06} className="h-full">
                  <article className="h-full rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden flex flex-col justify-between transition-[transform,border-color] duration-[250ms] hover:-translate-y-1 hover:border-[#000000]">
                    <div>
                      <Link to={`/study/${batch.id}`} className="block">
                        <PhotoCard
                          src={batch.thumbnail400 || batch.image}
                          alt={batch.title}
                          surface={batch.surface ?? 'sky'}
                          aspect="4/3"
                          rounded="top"
                        />
                      </Link>
                      <div className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-2 min-w-0">
                            <span className="inline-block px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] text-[#001c64] type-ui-small">
                              {batch.categoryTag}
                            </span>
                            <h3 className="type-body-strong text-[#000000] text-[18px] line-clamp-2">{batch.title}</h3>
                          </div>
                          <AnimatedProgressRing percent={pct} size={52} strokeWidth={5} />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex justify-between type-caption text-[#545d68]">
                            <span>{done}/{lectures.length} lectures</span>
                            <span className="font-bold text-[#000000]">{pct}%</span>
                          </div>
                          <AnimatedProgressBar percent={pct} />
                        </div>
                      </div>
                    </div>
                    <div className="p-5 pt-0">
                      <Link
                        to={`/study/${batch.id}`}
                        className="button-capsule w-full !py-2.5 inline-flex items-center justify-center gap-2"
                      >
                        <BookOpen className="w-4 h-4" aria-hidden="true" />
                        <span>Open batch</span>
                      </Link>
                    </div>
                  </article>
                </SubtleReveal>
              );
            })}
            </div>
          )}
        </section>

        {/* SNAPSHOT ROW: PLANNER, MENTOR SESSION, CURRENT AFFAIRS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-3">
            <div className="flex items-center justify-between">
              <span className="type-ui-small uppercase text-[#545d68]">Planner snapshot</span>
              <Calendar className="w-4 h-4 text-[#000000]" aria-hidden="true" />
            </div>
            <h3 className="type-heading-md text-[#000000]">
              {plannerDone}/{plannerTasks.length} completed today
            </h3>
            <p className="type-ui-md text-[#545d68]">
              Target: {plannerConfig.hoursPerDay} hrs/day across {plannerConfig.subjects.length} subjects.
            </p>
            <Link to="/study/planner" className="type-link-label text-[#000000] inline-flex items-center gap-1 hover:underline">
              <span>Open planner</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-3">
            <div className="flex items-center justify-between">
              <span className="type-ui-small uppercase text-[#545d68]">Next mentor call</span>
              <Users className="w-4 h-4 text-[#000000]" aria-hidden="true" />
            </div>
            {bookedSessions[0] ? (
              <>
                <h3 className="type-heading-md text-[#000000]">{bookedSessions[0].mentorName}</h3>
                <p className="type-ui-md text-[#545d68]">
                  {bookedSessions[0].slotLabel} • {bookedSessions[0].programType}
                </p>
                <Link to="/study/mentorship" className="type-link-label text-[#000000] inline-flex items-center gap-1 hover:underline">
                  <span>Open session room</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <>
                <h3 className="type-heading-md text-[#000000]">No active session</h3>
                <Link to="/mentorship" className="type-link-label text-[#000000] inline-flex items-center gap-1 hover:underline">
                  <span>Book a mentor</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#000000] text-[#ffffff] space-y-3">
            <div className="flex items-center justify-between">
              <span className="type-ui-small uppercase text-[#60cdff]">Daily Current Affairs</span>
              <Newspaper className="w-4 h-4 text-[#60cdff]" aria-hidden="true" />
            </div>
            <h3 className="type-body-strong text-[18px] text-[#ffffff]">{todayCA.title}</h3>
            <p className="type-caption text-[#ffffff] line-clamp-2">{todayCA.summary}</p>
            <Link to="/study/current-affairs" className="type-link-label text-[#60cdff] inline-flex items-center gap-1 hover:underline">
              <span>Read &amp; take quiz</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* RECOMMENDED BATCHES */}
        {recommendedBatches.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="type-heading-md text-[#000000]">Recommended for your attempt</h2>
              <Link to="/study/refer" className="inline-flex items-center gap-1.5 type-ui-md font-bold text-[#000000] underline">
                <Gift className="w-4 h-4" aria-hidden="true" />
                <span>Refer &amp; earn</span>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recommendedBatches.map((b) => (
                <div key={b.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="type-caption text-[#545d68]">{b.categoryTag} • {b.language}</span>
                    <p className="type-body-strong text-[#000000] truncate">{b.title}</p>
                    <Link to={`/batches/${b.slug}`} className="type-caption text-[#000000] underline font-bold">
                      View batch →
                    </Link>
                  </div>
                  <img
                    src={b.thumbnail400 || b.image}
                    alt={b.title}
                    className="w-16 h-12 rounded-[6px] object-cover shrink-0"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
