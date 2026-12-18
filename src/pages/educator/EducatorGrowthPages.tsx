import { useState } from 'react';
import { Download } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { StatTile } from '../../components/ui/StatTile';
import { formatINR } from '../../lib/format';
import { triggerMockAssetDownload } from '../../lib/studyHelpers';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';

export function EducatorMarketingPage() {
  const coupons = useMarketplaceStore((s) => s.coupons);
  const createCoupon = useMarketplaceStore((s) => s.createCoupon);
  const [code, setCode] = useState('');
  const [value, setValue] = useState('15');

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="type-heading-lg text-[#000000]">Marketing &amp; Coupons</h1>
        <p className="type-body-md text-[#545d68]">Create promotional codes and manage your public educator storefront.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!code.trim()) return;
          createCoupon({
            code: code.trim().toUpperCase(),
            title: `${value}% educator promo`,
            type: 'percent',
            value: Number(value) || 10,
            maxDiscount: 1500,
            minOrder: 999,
            description: 'Educator campaign coupon.',
            usageCount: 0,
            scope: 'educator',
          });
          setCode('');
        }}
        className="rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 flex flex-col sm:flex-row gap-3 items-end"
      >
        <div className="floating-field flex-1 w-full">
          <label htmlFor="mk-code" className="floating-label">New coupon code</label>
          <input id="mk-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SAMHITA15" className="floating-input uppercase" />
        </div>
        <div className="floating-field w-full sm:w-40">
          <label htmlFor="mk-pct" className="floating-label">Discount %</label>
          <input id="mk-pct" type="number" value={value} onChange={(e) => setValue(e.target.value)} className="floating-input" />
        </div>
        <button type="submit" className="button-primary shrink-0">Create coupon</button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {coupons.map((c) => (
          <div key={c.code} className="rounded-[12px] border border-[#cccccc] p-4 bg-[#ffffff] flex justify-between items-center">
            <div>
              <p className="type-body-strong text-[#000000]">{c.code}</p>
              <p className="type-caption text-[#545d68]">{c.title}</p>
            </div>
            <span className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">
              {c.expired ? 'Expired' : `${c.usageCount ?? 0} uses`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducatorMentorshipPage() {
  const bookedSessions = useMarketplaceStore((s) => s.bookedSessions);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="type-heading-lg text-[#000000]">Mentorship Schedule &amp; Mentees</h1>
        <p className="type-body-md text-[#545d68]">Upcoming 1-on-1 strategy calls and active mentorship tiers.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bookedSessions.map((s) => (
          <div key={s.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] space-y-1.5">
            <span className="px-2.5 py-0.5 rounded-[6px] bg-[#60cdff] type-ui-small">{s.tier}</span>
            <p className="type-body-strong text-[#000000] pt-1">{s.mentorName} — {s.programType}</p>
            <p className="type-ui-md text-[#545d68]">{s.slotLabel}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducatorReviewsPage() {
  const batches = useMarketplaceStore((s) => s.batches);
  const replyToReview = useMarketplaceStore((s) => s.replyToReview);
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <h1 className="type-heading-lg text-[#000000]">Student Reviews &amp; Replies</h1>
      <div className="space-y-4">
        {batches.slice(0, 4).flatMap((b) =>
          b.reviews.map((rev) => (
            <div key={rev.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] space-y-3">
              <div className="flex justify-between">
                <span className="type-body-strong">{rev.studentName} • {b.title}</span>
                <span className="type-ui-small">{rev.rating}.0 ★</span>
              </div>
              <p className="type-body-md text-[#545d68]">{rev.comment}</p>
              {rev.educatorReply ? (
                <p className="p-3 rounded-[8px] bg-[#f0f2f9] type-ui-md">
                  <strong>Educator reply:</strong> {rev.educatorReply}
                </p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText[rev.id] ?? ''}
                    onChange={(e) => setReplyText((p) => ({ ...p, [rev.id]: e.target.value }))}
                    placeholder="Write public reply..."
                    className="input-plain flex-1 px-3 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const t = replyText[rev.id];
                      if (t?.trim()) replyToReview(b.id, rev.id, t);
                    }}
                    className="button-capsule !py-2 !px-4"
                  >
                    Reply
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function EducatorEarningsPage() {
  const payouts = useMarketplaceStore((s) => s.payouts);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="type-heading-lg text-[#000000]">Earnings &amp; Settlements</h1>
        <button
          type="button"
          onClick={() =>
            triggerMockAssetDownload(
              'educator-payouts.csv',
              ['ID,Period,Gross,Commission,Net,Status', ...payouts.map((p) => `${p.id},${p.period},${p.grossAmount},${p.commissionAmount},${p.netAmount},${p.status}`)].join('\n')
            )
          }
          className="button-outlined !py-2 !px-5 inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export statement</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatTile label="Total net settled" value={formatINR(357000)} tone="royal" />
        <StatTile label="Pending cycle" value={formatINR(505750)} tone="sky" />
        <StatTile label="Platform commission" value="15%" tone="white" />
      </div>

      <div className="rounded-[16px] border border-[#000000] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#000000] bg-[#f0f2f9] type-body-strong">
              <th className="py-3 px-4">Payout ID</th>
              <th className="py-3 px-4">Period</th>
              <th className="py-3 px-4">Gross</th>
              <th className="py-3 px-4">Net Payable</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#000000] type-body-md">
            {payouts.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-bold">{p.id}</td>
                <td className="py-3 px-4">{p.period}</td>
                <td className="py-3 px-4">{formatINR(p.grossAmount)}</td>
                <td className="py-3 px-4 font-bold">{formatINR(p.netAmount)}</td>
                <td className="py-3 px-4">
                  <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">{p.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const FUNNEL_DATA = [
  { stage: 'Batch Views', count: 14200 },
  { stage: 'Demo Played', count: 5100 },
  { stage: 'Added to Cart', count: 1940 },
  { stage: 'Paid Enrolments', count: 1210 },
];

export function EducatorAnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="type-heading-lg text-[#000000]">Conversion Funnel &amp; Retention</h1>
      <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
        <p className="type-body-strong text-[#000000]">Views → Cart → Paid (Demo 30d)</p>
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={FUNNEL_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#cccccc" />
              <XAxis dataKey="stage" tick={{ fill: '#000000', fontSize: 12 }} />
              <YAxis tick={{ fill: '#545d68', fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#002991" fill="#60cdff" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function EducatorSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="type-heading-lg text-[#000000]">Team Roles &amp; Studio Settings</h1>
      <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
        <h2 className="type-body-strong text-[#000000]">Faculty &amp; TA Team</h2>
        <ul className="divide-y divide-[#cccccc] type-body-md">
          <li className="py-3 flex justify-between"><span>Arjun Deshmukh</span><span className="type-caption font-bold">Lead Faculty</span></li>
          <li className="py-3 flex justify-between"><span>Riya Kapoor (TA)</span><span className="type-caption font-bold">Doubt Moderator</span></li>
          <li className="py-3 flex justify-between"><span>Sandeep Nair</span><span className="type-caption font-bold">Mains Evaluator</span></li>
        </ul>
      </div>
      <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#f0f2f9] space-y-2">
        <h2 className="type-body-strong text-[#000000]">Webhook Endpoint (Placeholder)</h2>
        <code className="block p-3 rounded-[4px] bg-[#ffffff] border border-[#cccccc] type-caption">
          https://api.samhita-prep.example/webhooks/yukti-enrolments
        </code>
      </div>
    </div>
  );
}
