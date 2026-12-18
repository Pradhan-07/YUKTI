import { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  CreditCard,
  DollarSign,
  FileEdit,
  HelpCircle,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Tag,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ConsoleShell, type SidebarItem } from '../../components/ui/ConsoleShell';
import { StatTile } from '../../components/ui/StatTile';
import { formatINR } from '../../lib/format';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';
import {
  AdminCmsPage,
  AdminCouponsPage,
  AdminNotificationsPage,
  AdminOrdersPage,
  AdminPayoutsPage,
  AdminReportsPage,
  AdminSettingsPage,
  AdminStudentsPage,
  AdminSupportPage,
} from './AdminOpsPages';

export function AdminPanel() {
  const batches = useMarketplaceStore((s) => s.batches);
  const mentors = useMarketplaceStore((s) => s.mentors);
  const apps = useMarketplaceStore((s) => s.educatorApplications);

  const pendingBatches = batches.filter((b) => b.status === 'pending').length;
  const pendingMentors = mentors.filter((m) => m.status === 'pending').length;
  const pendingApps = apps.filter((a) => a.status === 'pending').length;

  const navItems: SidebarItem[] = [
    { label: 'Dashboard', to: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Educators KYC', to: '/admin/educators', icon: <UserCheck className="w-4 h-4" />, badge: pendingApps },
    { label: 'Batches Queue', to: '/admin/batches', icon: <BookOpen className="w-4 h-4" />, badge: pendingBatches },
    { label: 'Mentors', to: '/admin/mentors', icon: <ShieldCheck className="w-4 h-4" />, badge: pendingMentors },
    { label: 'Students', to: '/admin/students', icon: <Users className="w-4 h-4" /> },
    { label: 'Orders & Refunds', to: '/admin/orders', icon: <CreditCard className="w-4 h-4" /> },
    { label: 'Payouts', to: '/admin/payouts', icon: <DollarSign className="w-4 h-4" /> },
    { label: 'Global Coupons', to: '/admin/coupons', icon: <Tag className="w-4 h-4" /> },
    { label: 'CMS & Ticker', to: '/admin/cms', icon: <FileEdit className="w-4 h-4" /> },
    { label: 'Broadcasts', to: '/admin/notifications', icon: <Bell className="w-4 h-4" /> },
    { label: 'Support Inbox', to: '/admin/support', icon: <HelpCircle className="w-4 h-4" /> },
    { label: 'Reports', to: '/admin/reports', icon: <BarChart3 className="w-4 h-4" /> },
    { label: 'Settings & Audit', to: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <ConsoleShell panelTitle="Yukti IAS • Marketplace Governance" roleLabel="Admin" navItems={navItems}>
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="educators" element={<AdminEducatorsPage />} />
        <Route path="batches" element={<AdminBatchesPage />} />
        <Route path="mentors" element={<AdminMentorsPage />} />
        <Route path="students" element={<AdminStudentsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="payouts" element={<AdminPayoutsPage />} />
        <Route path="coupons" element={<AdminCouponsPage />} />
        <Route path="cms" element={<AdminCmsPage />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="support" element={<AdminSupportPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Routes>
    </ConsoleShell>
  );
}

const DAILY_GMV = [
  { day: 'Mon', gmv: 145000, signups: 62 },
  { day: 'Tue', gmv: 178000, signups: 74 },
  { day: 'Wed', gmv: 162000, signups: 69 },
  { day: 'Thu', gmv: 215000, signups: 91 },
  { day: 'Fri', gmv: 248000, signups: 108 },
  { day: 'Sat', gmv: 310000, signups: 134 },
];

function AdminOverview() {
  const batches = useMarketplaceStore((s) => s.batches);
  const educators = useMarketplaceStore((s) => s.educators);
  const orders = useMarketplaceStore((s) => s.orders);
  const cms = useMarketplaceStore((s) => s.cms);

  const gmv = orders.reduce((s, o) => s + o.total, 0) + 1258000;
  const commission = Math.round(gmv * (cms.platformCommissionPercent / 100));
  const pendingBatches = batches.filter((b) => b.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* BLACK HEADER BAND (Admin header) */}
      <div className="rounded-[16px] bg-[#000000] text-[#ffffff] border border-[#000000] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="type-heading-lg text-[#ffffff]">Marketplace Command Center</h1>
          <p className="type-body-md text-[#60cdff]">
            {pendingBatches} batch submission(s) awaiting review • Commission rate {cms.platformCommissionPercent}%
          </p>
        </div>
        <Link to="/admin/batches" className="button-primary-on-dark !py-2.5 !px-5 self-start sm:self-auto">
          Review queue ({pendingBatches})
        </Link>
      </div>

      {/* Stat Tiles (EXACTLY ONE hero surface tile + white tiles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile index={0} label="Marketplace GMV" value={formatINR(gmv)} sublabel="Demo 30d volume" tone="royal" />
        <StatTile index={1} label="Platform commission" value={formatINR(commission)} sublabel={`${cms.platformCommissionPercent}% net take`} tone="white" />
        <StatTile index={2} label="Active educators" value={educators.length} sublabel="Verified collectives" tone="white" />
        <StatTile index={3} label="Orders / Refund rate" value={`${orders.length} / 1.4%`} sublabel="Healthy threshold" tone="white" />
      </div>

      <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
        <h2 className="type-heading-md text-[#000000]">Daily GMV trend (Demo)</h2>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={DAILY_GMV}>
              <CartesianGrid strokeDasharray="3 3" stroke="#cccccc" />
              <XAxis dataKey="day" tick={{ fill: '#000000', fontSize: 12 }} />
              <YAxis tick={{ fill: '#545d68', fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="gmv" stroke="#002991" fill="#60cdff" isAnimationActive animationDuration={900} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function AdminEducatorsPage() {
  const apps = useMarketplaceStore((s) => s.educatorApplications);
  const reviewApp = useMarketplaceStore((s) => s.reviewEducatorApplication);
  const [reason, setReason] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <h1 className="type-heading-lg text-[#000000]">Educator Applications &amp; KYC Review</h1>
      <div className="space-y-4">
        {apps.map((app) => (
          <div key={app.id} className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-1.5">
              <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-ui-small uppercase text-[#001c64]">
                {app.status}
              </span>
              <h2 className="type-heading-md text-[#000000]">{app.instituteName}</h2>
              <p className="type-ui-md text-[#545d68]">
                {app.applicantName} • {app.email} • {app.phone}
              </p>
              <p className="type-caption text-[#000000]">
                KYC File: <strong>{app.kycDocName}</strong> • Bank A/C ending {app.bankLast4}
              </p>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <input
                type="text"
                placeholder="Review note / reason (optional)..."
                value={reason[app.id] ?? ''}
                onChange={(e) => setReason((p) => ({ ...p, [app.id]: e.target.value }))}
                className="input-plain w-full px-3 py-2"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => reviewApp(app.id, 'approved', reason[app.id] || 'KYC verified')}
                  className="button-primary !py-2 !px-5 text-[14px]"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() =>
                    reviewApp(app.id, 'changes_requested', reason[app.id] || 'Re-upload clear GST certificate')
                  }
                  className="button-outlined !py-2 !px-5 text-[14px]"
                >
                  Request changes
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminBatchesPage() {
  const batches = useMarketplaceStore((s) => s.batches);
  const setBatchApproval = useMarketplaceStore((s) => s.setBatchApproval);
  const toggleBatchFeatured = useMarketplaceStore((s) => s.toggleBatchFeatured);

  return (
    <div className="space-y-6">
      <h1 className="type-heading-lg text-[#000000]">Batches Moderation &amp; Featuring</h1>
      <div className="rounded-[16px] border border-[#000000] overflow-x-auto bg-[#ffffff]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#000000] bg-[#f0f2f9] type-body-strong">
              <th className="py-3.5 px-4">Batch &amp; Educator</th>
              <th className="py-3.5 px-4">Price</th>
              <th className="py-3.5 px-4">Refund Policy</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#000000] type-ui-md">
            {batches.map((b) => (
              <tr key={b.id}>
                <td className="py-3.5 px-4">
                  <p className="font-bold text-[#000000]">{b.title}</p>
                  <p className="type-caption text-[#545d68]">{b.instituteName} • {b.language}</p>
                </td>
                <td className="py-3.5 px-4 font-bold">{formatINR(b.price)}</td>
                <td className="py-3.5 px-4 type-caption text-[#545d68] max-w-xs">{b.refundPolicy}</td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold uppercase">
                    {b.status}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex flex-wrap gap-2">
                    {b.status !== 'approved' && (
                      <button type="button" onClick={() => setBatchApproval(b.id, 'approved')} className="button-primary !py-1.5 !px-3.5 text-[13px]">
                        Approve
                      </button>
                    )}
                    {b.status !== 'rejected' && (
                      <button type="button" onClick={() => setBatchApproval(b.id, 'rejected')} className="button-outlined !py-1.5 !px-3.5 text-[13px]">
                        Take down
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleBatchFeatured(b.id)}
                      className={`px-3 py-1.5 rounded-[4px] border type-caption font-bold cursor-pointer ${
                        b.featured ? 'bg-[#60cdff] text-[#000000] border-[#000000]' : 'bg-[#ffffff] border-[#929496]'
                      }`}
                    >
                      {b.featured ? 'Featured' : 'Feature'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminMentorsPage() {
  const mentors = useMarketplaceStore((s) => s.mentors);
  const setMentorApproval = useMarketplaceStore((s) => s.setMentorApproval);

  return (
    <div className="space-y-6">
      <h1 className="type-heading-lg text-[#000000]">Mentor Approvals &amp; Directory</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mentors.map((m) => (
          <div key={m.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img src={m.portrait} alt={m.name} className="w-12 h-14 rounded-[6px] object-cover object-top shrink-0" />
              <div className="min-w-0">
                <p className="type-body-strong text-[#000000] truncate">{m.name}</p>
                <p className="type-caption text-[#545d68] truncate">{m.role}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-[4px] bg-[#f0f2f9] type-caption font-bold uppercase">
                  {m.status}
                </span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              {m.status !== 'approved' && (
                <button type="button" onClick={() => setMentorApproval(m.id, 'approved')} className="button-primary !py-1.5 !px-3.5 text-[13px]">
                  Approve
                </button>
              )}
              {m.status !== 'rejected' && (
                <button type="button" onClick={() => setMentorApproval(m.id, 'rejected')} className="button-outlined !py-1.5 !px-3.5 text-[13px]">
                  Reject
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
