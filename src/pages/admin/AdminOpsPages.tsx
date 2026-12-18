import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { formatINR } from '../../lib/format';
import { triggerMockAssetDownload } from '../../lib/studyHelpers';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';

export function AdminStudentsPage() {
  const navigate = useNavigate();
  const students = useMarketplaceStore((s) => s.studentsDirectory);
  const toggleStudentBlock = useMarketplaceStore((s) => s.toggleStudentBlock);
  const setRole = useMarketplaceStore((s) => s.setRole);

  const columns: ColumnDef<(typeof students)[number]>[] = [
    { key: 'name', header: 'Student', sortable: true, sortValue: (s) => s.name, render: (s) => <span className="font-bold">{s.name}</span> },
    { key: 'phone', header: 'Mobile', render: (s) => s.phone },
    { key: 'year', header: 'Attempt', render: (s) => `UPSC ${s.attemptYear}` },
    { key: 'status', header: 'Status', render: (s) => <span className="px-2 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">{s.status}</span> },
    {
      key: 'actions',
      header: 'Governance',
      render: (s) => (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => toggleStudentBlock(s.id)}
            className="button-outlined !py-1 !px-3 text-[12px]"
          >
            {s.status === 'Active' ? 'Block' : 'Unblock'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('student');
              navigate('/study');
            }}
            className="button-primary !py-1 !px-3 text-[12px]"
          >
            Impersonate
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="type-heading-lg text-[#000000]">Students Directory</h1>
      <DataTable
        rows={students}
        columns={columns}
        searchPlaceholder="Search students..."
        searchFilter={(s, q) => s.name.toLowerCase().includes(q) || s.phone.includes(q)}
      />
    </div>
  );
}

export function AdminOrdersPage() {
  const orders = useMarketplaceStore((s) => s.orders);
  const refundOrder = useMarketplaceStore((s) => s.refundOrder);

  return (
    <div className="space-y-6">
      <h1 className="type-heading-lg text-[#000000]">Orders, Payments &amp; Refunds</h1>
      <div className="rounded-[16px] border border-[#000000] overflow-x-auto bg-[#ffffff]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#000000] bg-[#f0f2f9] type-body-strong">
              <th className="py-3.5 px-4">Order ID</th>
              <th className="py-3.5 px-4">Aspirant</th>
              <th className="py-3.5 px-4">Method</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Refund</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#000000] type-ui-md">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="py-3.5 px-4 font-bold">{o.id}</td>
                <td className="py-3.5 px-4">{o.studentName}</td>
                <td className="py-3.5 px-4">{o.paymentMethod}</td>
                <td className="py-3.5 px-4 font-bold">{formatINR(o.total)}</td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">
                    {o.status}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  {o.status === 'Completed' ? (
                    <button
                      type="button"
                      onClick={() => refundOrder(o.id)}
                      className="button-outlined !py-1 !px-3 text-[12px]"
                    >
                      Issue refund
                    </button>
                  ) : (
                    <span className="type-caption text-[#545d68]">{o.status}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminPayoutsPage() {
  const payouts = useMarketplaceStore((s) => s.payouts);
  const setPayoutStatus = useMarketplaceStore((s) => s.setPayoutStatus);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="type-heading-lg text-[#000000]">Educator Payouts</h1>
        <button
          type="button"
          onClick={() =>
            triggerMockAssetDownload(
              'admin-payouts.csv',
              ['ID,Educator,Net,Status', ...payouts.map((p) => `${p.id},${p.educatorName},${p.netAmount},${p.status}`)].join('\n')
            )
          }
          className="button-outlined !py-2 !px-4 inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="space-y-3">
        {payouts.map((p) => (
          <div key={p.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="type-body-strong text-[#000000]">{p.educatorName} ({p.institute})</p>
              <p className="type-caption text-[#545d68]">{p.id} • {p.period} • Net {formatINR(p.netAmount)}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">{p.status}</span>
              {p.status !== 'Processed' && (
                <button type="button" onClick={() => setPayoutStatus(p.id, 'Processed')} className="button-primary !py-1.5 !px-4 text-[13px]">
                  Process payout
                </button>
              )}
              {p.status === 'Pending' && (
                <button type="button" onClick={() => setPayoutStatus(p.id, 'On Hold')} className="button-outlined !py-1.5 !px-4 text-[13px]">
                  Hold
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCouponsPage() {
  const coupons = useMarketplaceStore((s) => s.coupons);
  const createCoupon = useMarketplaceStore((s) => s.createCoupon);
  const [code, setCode] = useState('');

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="type-heading-lg text-[#000000]">Global Coupons &amp; Campaigns</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!code.trim()) return;
          createCoupon({
            code: code.trim().toUpperCase(),
            title: 'Global ₹750 off campaign',
            type: 'flat',
            value: 750,
            minOrder: 2500,
            description: 'Admin global campaign coupon.',
            usageCount: 0,
            scope: 'global',
          });
          setCode('');
        }}
        className="flex gap-3"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="NEW GLOBAL CODE (e.g. UPSC750)"
          className="input-plain flex-1 px-3 py-2 uppercase"
        />
        <button type="submit" className="button-primary !py-2 !px-5">Add global coupon</button>
      </form>
      <div className="space-y-2.5">
        {coupons.map((c) => (
          <div key={c.code} className="rounded-[12px] border border-[#cccccc] p-4 flex justify-between items-center">
            <div>
              <p className="type-body-strong">{c.code}</p>
              <p className="type-caption text-[#545d68]">{c.description}</p>
            </div>
            <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">
              {c.expired ? 'Expired' : 'Active'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCmsPage() {
  const cms = useMarketplaceStore((s) => s.cms);
  const updateCms = useMarketplaceStore((s) => s.updateCms);
  const [headline, setHeadline] = useState(cms.heroHeadline);
  const [ticker, setTicker] = useState(cms.offerTickerItems.join(' | '));
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="type-heading-lg text-[#000000]">CMS: Homepage Hero &amp; Ticker</h1>
        <p className="type-body-md text-[#545d68]">Edits update the live public homepage immediately.</p>
      </div>
      <div className="rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 space-y-4">
        <div className="floating-field">
          <label htmlFor="cms-hero" className="floating-label">Hero headline</label>
          <input id="cms-hero" value={headline} onChange={(e) => setHeadline(e.target.value)} className="floating-input" />
        </div>
        <div className="floating-field">
          <label htmlFor="cms-ticker" className="floating-label">Sky ticker items (separate with |)</label>
          <input id="cms-ticker" value={ticker} onChange={(e) => setTicker(e.target.value)} className="floating-input" />
        </div>
        {saved && (
          <p className="inline-flex items-center gap-1.5 type-ui-md font-bold text-[#000000]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>CMS published to public Home page</span>
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            updateCms({
              heroHeadline: headline,
              offerTickerItems: ticker.split('|').map((s) => s.trim()).filter(Boolean),
            });
            setSaved(true);
          }}
          className="button-primary"
        >
          Publish CMS changes
        </button>
      </div>
    </div>
  );
}

export function AdminNotificationsPage() {
  const pushBroadcast = useMarketplaceStore((s) => s.pushBroadcastNotification);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState<'all' | 'student' | 'educator'>('all');
  const [sent, setSent] = useState(false);

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="type-heading-lg text-[#000000]">Broadcast Composer &amp; Taxonomy</h1>
      <div className="rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 space-y-4">
        <div className="floating-field">
          <label htmlFor="bc-title" className="floating-label">Notification title</label>
          <input id="bc-title" value={title} onChange={(e) => setTitle(e.target.value)} className="floating-input" />
        </div>
        <div className="floating-field">
          <label htmlFor="bc-body" className="floating-label">Push / Email / SMS message</label>
          <textarea id="bc-body" rows={3} value={body} onChange={(e) => setBody(e.target.value)} className="floating-input" />
        </div>
        <select value={target} onChange={(e) => setTarget(e.target.value as 'all' | 'student' | 'educator')} className="input-plain px-3 py-2">
          <option value="all">All roles</option>
          <option value="student">Students only</option>
          <option value="educator">Educators only</option>
        </select>
        {sent && <p className="type-ui-md font-bold">Broadcast dispatched to notification bells.</p>}
        <button
          type="button"
          onClick={() => {
            if (!title.trim()) return;
            pushBroadcast(title, body, target);
            setSent(true);
            setTitle('');
            setBody('');
          }}
          className="button-primary"
        >
          Send broadcast
        </button>
      </div>
    </div>
  );
}

export function AdminSupportPage() {
  const tickets = useMarketplaceStore((s) => s.supportTickets);
  const resolveTicket = useMarketplaceStore((s) => s.resolveSupportTicket);
  const [reply, setReply] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <h1 className="type-heading-lg text-[#000000]">Support Ticket Inbox</h1>
      <div className="space-y-4">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] space-y-3">
            <div className="flex justify-between">
              <span className="type-body-strong">{t.id} • {t.subject}</span>
              <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold">{t.status}</span>
            </div>
            <p className="type-ui-md text-[#545d68]">{t.userName} ({t.role}): {t.message}</p>
            {t.reply ? (
              <p className="type-ui-md text-[#000000] font-bold">Resolved: {t.reply}</p>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={reply[t.id] ?? ''}
                  onChange={(e) => setReply((p) => ({ ...p, [t.id]: e.target.value }))}
                  placeholder="Macro reply or resolution note..."
                  className="input-plain flex-1 px-3 py-2"
                />
                <button
                  type="button"
                  onClick={() => resolveTicket(t.id, reply[t.id] || 'Resolved by Support Desk.')}
                  className="button-primary !py-2 !px-4 text-[13px]"
                >
                  Mark resolved
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReportsPage() {
  const educators = useMarketplaceStore((s) => s.educators);
  const data = educators.map((e) => ({ name: e.institute, learners: e.studentsCount }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="type-heading-lg text-[#000000]">Educator Performance Reports</h1>
        <button
          type="button"
          onClick={() =>
            triggerMockAssetDownload(
              'admin-educator-report.csv',
              ['Institute,Educator,Learners', ...educators.map((e) => `${e.institute},${e.name},${e.studentsCount}`)].join('\n')
            )
          }
          className="button-outlined !py-2 !px-4 inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>
      <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cccccc" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#000000', fontSize: 12 }} />
            <YAxis tick={{ fill: '#545d68', fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="learners" fill="#002991" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const cms = useMarketplaceStore((s) => s.cms);
  const updateCms = useMarketplaceStore((s) => s.updateCms);
  const auditLogs = useMarketplaceStore((s) => s.auditLogs);

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="type-heading-lg text-[#000000]">Platform Settings, Roles &amp; Audit Log</h1>
      <div className="rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="floating-field">
          <label htmlFor="set-comm" className="floating-label">Commission %</label>
          <input
            id="set-comm"
            type="number"
            value={cms.platformCommissionPercent}
            onChange={(e) => updateCms({ platformCommissionPercent: Number(e.target.value) || 15 })}
            className="floating-input"
          />
        </div>
        <div className="floating-field">
          <label htmlFor="set-gst" className="floating-label">GST %</label>
          <input
            id="set-gst"
            type="number"
            value={cms.gstPercent}
            onChange={(e) => updateCms({ gstPercent: Number(e.target.value) || 18 })}
            className="floating-input"
          />
        </div>
        <label className="flex items-center gap-2 bg-[#ffffff] border border-[#929496] rounded-[4px] px-4 py-3 cursor-pointer">
          <input
            type="checkbox"
            checked={cms.maintenanceMode}
            onChange={(e) => updateCms({ maintenanceMode: e.target.checked })}
            className="accent-[#000000] w-4 h-4"
          />
          <span className="type-ui-md font-bold">Maintenance banner</span>
        </label>
      </div>

      <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-3">
        <h2 className="type-body-strong text-[#000000]">Recent Audit Log</h2>
        <div className="divide-y divide-[#cccccc] type-ui-md">
          {auditLogs.map((log) => (
            <div key={log.id} className="py-2.5 flex flex-wrap justify-between gap-2">
              <span><strong>{log.actor}</strong> — {log.action} ({log.target})</span>
              <span className="type-caption text-[#545d68]">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
