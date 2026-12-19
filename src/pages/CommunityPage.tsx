import { MessageSquare, Trophy, Users } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useToast } from '../lib/toastContext';

const GROUPS = [
  { id: 'grp-1', title: 'Prelims 2027 Peer Group', platform: 'Telegram', members: '12,400+ aspirants' },
  { id: 'grp-2', title: 'Daily Mains Answer Writing', platform: 'WhatsApp', members: '4,800+ aspirants' },
  { id: 'grp-3', title: 'CSAT & Aptitude Sprint', platform: 'Telegram', members: '6,100+ aspirants' },
];

const LEADERBOARD = [
  { rank: 1, name: 'Aarav M. (Demo)', points: 1420, streak: '19 days' },
  { rank: 2, name: 'Sneha K. (Demo)', points: 1380, streak: '16 days' },
  { rank: 3, name: 'Rohan V. (Demo)', points: 1295, streak: '14 days' },
  { rank: 4, name: 'Priya S. (Demo)', points: 1210, streak: '12 days' },
];

export function CommunityPage() {
  const { pushToast } = useToast();

  return (
    <div className="bg-[#ffffff]">
      <SEOHead title="Aspirant Community — Yukti IAS" description="Study groups, weekly leaderboard, and peer discussions." />

      <section className="surface-black border-b border-[#000000] py-14">
        <div className="container-page space-y-3">
          <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small">
            Community
          </span>
          <h1 className="type-heading-xl text-[#ffffff]">Study together, stay accountable</h1>
          <p className="type-body-lg text-[#60cdff] max-w-[640px]">
            Join moderated Telegram &amp; WhatsApp study rooms and track your weekly practice rank. Demo data.
          </p>
        </div>
      </section>

      <section className="container-page py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="type-heading-md text-[#000000]">Peer study groups</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {GROUPS.map((g) => (
              <div key={g.id} className="rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-[4px] bg-[#ffffff] border border-[#cccccc] type-ui-small text-[#000000]">
                    {g.platform}
                  </span>
                  <Users className="w-4 h-4 text-[#000000]" aria-hidden="true" />
                </div>
                <h3 className="type-body-strong text-[#000000]">{g.title}</h3>
                <p className="type-caption text-[#545d68]">{g.members}</p>
                <button
                  type="button"
                  onClick={() => pushToast({ title: `Opened mock invite for ${g.title}` })}
                  className="btn-capsule"
                >
                  Join group →
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#000000]" aria-hidden="true" />
              <h3 className="type-body-strong text-[#000000]">Recent peer discussion</h3>
            </div>
            <p className="type-body-md text-[#545d68]">
              &ldquo;How are you balancing Laxmikanth revision with daily GS2 answer writing?&rdquo; — 18 replies
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[16px] border border-[#000000] bg-[#ffffff] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#000000]" aria-hidden="true" />
            <h2 className="type-heading-md text-[#000000]">Weekly leaderboard</h2>
          </div>
          <div className="divide-y divide-[#cccccc]">
            {LEADERBOARD.map((row) => (
              <div key={row.rank} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#f0f2f9] border border-[#000000] flex items-center justify-center type-ui-small font-bold">
                    {row.rank}
                  </span>
                  <div>
                    <p className="type-body-strong text-[#000000]">{row.name}</p>
                    <p className="type-caption text-[#545d68]">Streak: {row.streak}</p>
                  </div>
                </div>
                <span className="type-body-strong text-[#000000]">{row.points} pts</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
