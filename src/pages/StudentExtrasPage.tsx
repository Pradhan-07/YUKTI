import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, Bookmark, CheckCircle2, Copy, HelpCircle, LogOut, RefreshCw } from 'lucide-react';
import { BatchCard } from '../components/BatchCard';
import { UserAvatar } from '../components/UserAvatar';
import { isSupabaseConfigured } from '../lib/supabase';
import { signInWithSupabaseGoogle } from '../lib/supabaseSync';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function StudentWishlistPage() {
  const batches = useMarketplaceStore((s) => s.batches);
  const educators = useMarketplaceStore((s) => s.educators);
  const wishlistIds = useMarketplaceStore((s) => s.wishlistIds);
  const toggleWishlist = useMarketplaceStore((s) => s.toggleWishlist);

  const items = batches.filter((b) => wishlistIds.includes(b.id));

  return (
    <div className="bg-[#ffffff] py-8 sm:py-12 min-h-[calc(100vh-72px)]">
      <div className="container-page space-y-8">
        <div>
          <Link to="/study" className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] mb-2">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Study Home</span>
          </Link>
          <h1 className="type-heading-lg text-[#000000]">Saved wishlist ({items.length})</h1>
        </div>

        {items.length === 0 ? (
          <div className="rounded-[16px] border border-[#cccccc] p-10 text-center bg-[#f0f2f9] space-y-4">
            <Bookmark className="w-8 h-8 text-[#000000] mx-auto" aria-hidden="true" />
            <p className="type-body-strong text-[#000000]">No saved batches yet</p>
            <Link to="/batches" className="button-primary inline-flex items-center">
              Explore batches
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {items.map((b) => (
              <div key={b.id} className="space-y-2">
                <BatchCard batch={b} educator={educators.find((e) => e.id === b.educatorId)} />
                <button
                  type="button"
                  onClick={() => toggleWishlist(b.id)}
                  className="type-caption underline text-[#545d68] cursor-pointer"
                >
                  Remove from wishlist
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StudentProfilePage() {
  const user = useMarketplaceStore((s) => s.user);
  return (
    <StudentProfileForm
      key={`${user.id ?? 'local'}-${user.email ?? user.phone}-${user.name}`}
    />
  );
}

function StudentProfileForm() {
  const navigate = useNavigate();
  const user = useMarketplaceStore((s) => s.user);
  const updateUserProfile = useMarketplaceStore((s) => s.updateUserProfile);
  const signOut = useMarketplaceStore((s) => s.signOut);
  const [name, setName] = useState(user.name);
  const [optional, setOptional] = useState(user.optionalSubject);
  const [saved, setSaved] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  return (
    <div className="bg-[#f0f2f9] py-8 sm:py-12 min-h-[calc(100vh-72px)]">
      <div className="container-page max-w-[760px] space-y-6">
        <Link to="/study" className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000]">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Study Home</span>
        </Link>
        <div className="bg-[#ffffff] rounded-[16px] border border-[#cccccc] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-4">
            <UserAvatar name={user.name} avatarUrl={user.avatarUrl} />
            <div className="min-w-0">
              <h1 className="type-heading-lg text-[#000000]">Profile &amp; exam preferences</h1>
              {user.email && (
                <p className="type-ui-md text-[#545d68] truncate">
                  {user.email} • {user.authProvider === 'google' ? 'Signed in with Google' : 'Account email'}
                </p>
              )}
            </div>
          </div>
          <div className="floating-field">
            <label htmlFor="prof-name" className="floating-label">Full name</label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="floating-input"
            />
          </div>
          <div className="floating-field">
            <label htmlFor="prof-opt" className="floating-label">Optional subject</label>
            <input
              id="prof-opt"
              type="text"
              value={optional}
              onChange={(e) => setOptional(e.target.value)}
              className="floating-input"
            />
          </div>
          <div className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-1">
            <p className="type-ui-small text-[#000000]">Registered account &amp; active devices</p>
            <p className="type-ui-md text-[#545d68]">
              {user.authProvider === 'google' && user.email
                ? `${user.email} (Google OAuth)`
                : `+91 ${user.phone}`}{' '}
              • Mac Desktop Web (Current session)
            </p>
          </div>
          {saved && (
            <p className="inline-flex items-center gap-1.5 type-ui-md font-bold text-[#000000]">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Preferences saved</span>
            </p>
          )}
          {switchError && (
            <p className="type-ui-md text-[#000000] bg-[#f0f2f9] border border-[#929496] rounded-[4px] p-3">
              {switchError}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                updateUserProfile({ name, optionalSubject: optional });
                setSaved(true);
              }}
              className="button-primary"
            >
              Save changes
            </button>
            {user.signedIn && isSupabaseConfigured() && (
              <button
                type="button"
                disabled={switching}
                onClick={async () => {
                  setSwitchError(null);
                  setSwitching(true);
                  try {
                    signOut();
                    await signInWithSupabaseGoogle('/study/profile');
                  } catch (err) {
                    setSwitching(false);
                    setSwitchError(
                      err instanceof Error ? err.message : 'Could not switch account.'
                    );
                  }
                }}
                className="button-outlined inline-flex items-center gap-2 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${switching ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{switching ? 'Switching…' : 'Switch Google account'}</span>
              </button>
            )}
            {user.signedIn && (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  navigate('/');
                }}
                className="button-outlined inline-flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StudentHelpReferPage({ mode }: { mode: 'help' | 'refer' | 'achievements' }) {
  const user = useMarketplaceStore((s) => s.user);
  const supportTickets = useMarketplaceStore((s) => s.supportTickets);
  const addSupportTicket = useMarketplaceStore((s) => s.addSupportTicket);
  const completedLectureIds = useMarketplaceStore((s) => s.completedLectureIds);
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);

  return (
    <div className="bg-[#ffffff] py-8 sm:py-12 min-h-[calc(100vh-72px)]">
      <div className="container-page max-w-[920px] space-y-8">
        <Link to="/study" className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000]">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Study Home</span>
        </Link>

        {mode === 'achievements' && (
          <div className="space-y-6">
            <h1 className="type-heading-lg text-[#000000]">Achievements &amp; milestones</h1>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { title: '5-Day Study Streak', desc: 'Completed planner tasks 5 days running.' },
                { title: `${completedLectureIds.length} Lectures Done`, desc: 'Consistent syllabus progression.' },
                { title: 'First Mains Copy', desc: 'Submitted evaluated GS-II answer sheet.' },
              ].map((ach) => (
                <div key={ach.title} className="rounded-[16px] border border-[#000000] p-6 bg-[#f0f2f9] space-y-2">
                  <Award className="w-6 h-6 text-[#000000]" aria-hidden="true" />
                  <h2 className="type-body-strong text-[#000000]">{ach.title}</h2>
                  <p className="type-ui-md text-[#545d68]">{ach.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode === 'refer' && (
          <div className="rounded-[16px] bg-[#60cdff] border border-[#000000] p-8 space-y-4">
            <h1 className="type-heading-lg text-[#000000]">Refer fellow aspirants &amp; earn credits</h1>
            <p className="type-body-md text-[#000000]">
              Share your demo code so friends get ₹500 off their first batch via <strong>FIRST500</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <code className="px-4 py-2.5 rounded-[4px] bg-[#ffffff] border border-[#000000] type-body-strong">
                YUKTI-AARAV-500
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('YUKTI-AARAV-500');
                  setCopied(true);
                }}
                className="button-primary inline-flex items-center gap-2"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>{copied ? 'Copied!' : 'Copy referral code'}</span>
              </button>
            </div>
          </div>
        )}

        {mode === 'help' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!subject.trim() || !msg.trim()) return;
                addSupportTicket({
                  userName: user.name,
                  role: 'student',
                  subject,
                  category: 'Batch Access',
                  message: msg,
                });
                setSubject('');
                setMsg('');
              }}
              className="md:col-span-6 rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 space-y-4"
            >
              <h1 className="type-heading-md text-[#000000] inline-flex items-center gap-2">
                <HelpCircle className="w-5 h-5" aria-hidden="true" />
                <span>Raise support ticket</span>
              </h1>
              <div className="floating-field">
                <label htmlFor="tkt-sub" className="floating-label">Subject</label>
                <input
                  id="tkt-sub"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="floating-input"
                />
              </div>
              <div className="floating-field">
                <label htmlFor="tkt-msg" className="floating-label">Issue details</label>
                <textarea
                  id="tkt-msg"
                  rows={4}
                  required
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  className="floating-input"
                />
              </div>
              <button type="submit" className="button-primary w-full">Submit ticket</button>
            </form>

            <div className="md:col-span-6 space-y-3">
              <h2 className="type-heading-md text-[#000000]">My support tickets</h2>
              {supportTickets.map((t) => (
                <div key={t.id} className="rounded-[12px] border border-[#cccccc] p-4 bg-[#ffffff] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="type-ui-small text-[#000000]">{t.id}</span>
                    <span className="px-2 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">
                      {t.status}
                    </span>
                  </div>
                  <p className="type-body-strong text-[#000000]">{t.subject}</p>
                  <p className="type-ui-md text-[#545d68]">{t.message}</p>
                  {t.reply && <p className="type-caption text-[#000000] font-bold">Reply: {t.reply}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
