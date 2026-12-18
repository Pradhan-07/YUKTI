import { useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  FolderOpen,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Plus,
  Radio,
  Settings,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ConsoleShell, type SidebarItem } from '../../components/ui/ConsoleShell';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { FileUploader } from '../../components/ui/FileUploader';
import { StatTile } from '../../components/ui/StatTile';
import { formatINR, formatIndianNumber } from '../../lib/format';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';
import type { Batch, BatchLanguage, ExamStage } from '../../types';
import {
  EducatorEarningsPage,
  EducatorAnalyticsPage,
  EducatorMarketingPage,
  EducatorMentorshipPage,
  EducatorReviewsPage,
  EducatorSettingsPage,
} from './EducatorGrowthPages';
import {
  EducatorDoubtsPage,
  EducatorLibraryPage,
  EducatorLivePage,
  EducatorStudentsPage,
  EducatorTestsPage,
} from './EducatorOpsPages';

const IMAGE_CHOICES = [
  { label: 'Foundation Books Sunrise', value: '/images/batches/yukti-prarambh-foundation-2027.webp' },
  { label: 'Prelims Target & Bubbles', value: '/images/batches/yukti-prelims-sureshot-2027.webp' },
  { label: 'Mains Paper & Stopwatch', value: '/images/batches/yukti-mains-answer-writing-lab.webp' },
  { label: 'Polity Scales & Column', value: '/images/batches/yukti-polity-and-governance.webp' },
  { label: 'Economy Chart & Coin', value: '/images/batches/yukti-economy-simplified.webp' },
  { label: 'Current Affairs Newspaper', value: '/images/batches/yukti-daily-current-affairs.webp' },
];

export function EducatorPanel() {
  const doubts = useMarketplaceStore((s) => s.doubts);
  const openDoubtsCount = doubts.filter((d) => d.status === 'Open').length;

  const navItems: SidebarItem[] = [
    { label: 'Dashboard', to: '/educator', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Onboarding KYC', to: '/educator/onboarding', icon: <UserCheck className="w-4 h-4" /> },
    { label: 'Batches & Wizard', to: '/educator/batches', icon: <BookOpen className="w-4 h-4" /> },
    { label: 'Content Library', to: '/educator/library', icon: <FolderOpen className="w-4 h-4" /> },
    { label: 'Live Studio', to: '/educator/live', icon: <Radio className="w-4 h-4" /> },
    { label: 'Tests & Eval', to: '/educator/tests', icon: <ClipboardCheck className="w-4 h-4" /> },
    { label: 'Doubt Inbox', to: '/educator/doubts', icon: <MessageSquare className="w-4 h-4" />, badge: openDoubtsCount },
    { label: 'Students CRM', to: '/educator/students', icon: <Users className="w-4 h-4" /> },
    { label: 'Marketing', to: '/educator/marketing', icon: <Megaphone className="w-4 h-4" /> },
    { label: 'Mentorship', to: '/educator/mentorship', icon: <Users className="w-4 h-4" /> },
    { label: 'Reviews', to: '/educator/reviews', icon: <Star className="w-4 h-4" /> },
    { label: 'Earnings', to: '/educator/earnings', icon: <DollarSign className="w-4 h-4" /> },
    { label: 'Analytics', to: '/educator/analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { label: 'Team & Settings', to: '/educator/settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <ConsoleShell panelTitle="Samhita Prep • Educator Studio" roleLabel="Educator" navItems={navItems}>
      <Routes>
        <Route index element={<EducatorOverview />} />
        <Route path="onboarding" element={<EducatorOnboardingPage />} />
        <Route path="batches" element={<EducatorBatchesPage />} />
        <Route path="batches/new" element={<EducatorBatchWizard />} />
        <Route path="library" element={<EducatorLibraryPage />} />
        <Route path="live" element={<EducatorLivePage />} />
        <Route path="tests" element={<EducatorTestsPage />} />
        <Route path="doubts" element={<EducatorDoubtsPage />} />
        <Route path="students" element={<EducatorStudentsPage />} />
        <Route path="marketing" element={<EducatorMarketingPage />} />
        <Route path="mentorship" element={<EducatorMentorshipPage />} />
        <Route path="reviews" element={<EducatorReviewsPage />} />
        <Route path="earnings" element={<EducatorEarningsPage />} />
        <Route path="analytics" element={<EducatorAnalyticsPage />} />
        <Route path="settings" element={<EducatorSettingsPage />} />
      </Routes>
    </ConsoleShell>
  );
}

function EducatorOverview() {
  const batches = useMarketplaceStore((s) => s.batches);
  const orders = useMarketplaceStore((s) => s.orders);
  const doubts = useMarketplaceStore((s) => s.doubts);
  const answerSubmissions = useMarketplaceStore((s) => s.answerSubmissions);

  const totalStudents = batches.reduce((s, b) => s + b.enrolledCount, 0);
  const estimatedRevenue = batches.reduce(
    (s, b) => s + b.price * Math.max(10, Math.round(b.enrolledCount * 0.08)),
    0
  );
  const openDoubts = doubts.filter((d) => d.status === 'Open').length;
  const pendingEval = answerSubmissions.filter((a) => a.status === 'Pending Evaluation').length;

  const chartData = batches.slice(0, 6).map((b) => ({
    name: b.title.replace('Yukti ', '').slice(0, 12),
    learners: b.enrolledCount,
  }));

  return (
    <div className="space-y-6">
      {/* ROYAL GREETING BAND (Educator header) */}
      <div className="rounded-[16px] bg-[#002991] text-[#ffffff] border border-[#000000] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="type-heading-lg text-[#ffffff]">Welcome back, Arjun Deshmukh</h1>
          <p className="type-body-md text-[#60cdff]">
            {openDoubts} open doubts • {pendingEval} Mains copies awaiting evaluation
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/educator/batches/new" className="button-primary-on-dark !py-2.5 !px-5 inline-flex items-center gap-2">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New batch</span>
          </Link>
          <Link to="/educator/live" className="button-capsule-white !py-2.5 !px-5 inline-flex items-center gap-2">
            <Radio className="w-4 h-4" aria-hidden="true" />
            <span>Go live</span>
          </Link>
        </div>
      </div>

      {/* Stat Tiles (EXACTLY ONE hero surface tile + white tiles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile index={0} label="Estimated revenue" value={formatINR(estimatedRevenue)} sublabel="Across active cohorts" tone="royal" />
        <StatTile index={1} label="Enrolled aspirants" value={formatIndianNumber(totalStudents)} sublabel="Demo cohort total" tone="white" />
        <StatTile index={2} label="Pending doubts" value={openDoubts} sublabel="24h SLA active" tone="white" />
        <StatTile index={3} label="Recent orders" value={orders.length} sublabel="Live order feed" tone="white" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
          <h2 className="type-heading-md text-[#000000]">Enrolment by batch</h2>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cccccc" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#000000', fontSize: 12 }} />
                <YAxis tick={{ fill: '#545d68', fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="learners" fill="#002991" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={900} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[16px] border border-[#cccccc] p-6 bg-[#f0f2f9] space-y-4">
          <h2 className="type-heading-md text-[#000000]">Quick actions &amp; live orders</h2>
          <div className="space-y-2.5">
            {orders.slice(0, 3).map((o) => (
              <div key={o.id} className="p-3.5 rounded-[12px] bg-[#ffffff] border border-[#cccccc] flex justify-between items-center">
                <div>
                  <p className="type-ui-md font-bold text-[#000000]">{o.studentName}</p>
                  <p className="type-caption text-[#545d68]">{o.id} • {o.paymentMethod}</p>
                </div>
                <span className="type-body-strong text-[#000000]">{formatINR(o.total)}</span>
              </div>
            ))}
          </div>
          <Link to="/educator/tests" className="button-capsule w-full text-center block">
            Open evaluation queue ({pendingEval})
          </Link>
        </div>
      </div>
    </div>
  );
}

function EducatorOnboardingPage() {
  const applications = useMarketplaceStore((s) => s.educatorApplications);
  const submitEducatorApplication = useMarketplaceStore((s) => s.submitEducatorApplication);

  const [instituteName, setInstituteName] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [subjects, setSubjects] = useState('Indian Polity, Governance');
  const [kycDocName, setKycDocName] = useState('');
  const [bankLast4, setBankLast4] = useState('4412');
  const [agreed, setAgreed] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instituteName.trim() || !applicantName.trim() || !agreed) return;
    submitEducatorApplication({
      instituteName: instituteName.trim(),
      applicantName: applicantName.trim(),
      email: email || 'faculty@institute.example',
      phone: '+91 98100 12345',
      subjects: subjects.split(',').map((s) => s.trim()),
      kycDocName: kycDocName || 'institute-kyc-bundle.pdf',
      bankLast4,
    });
    setSubmitted(true);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="type-heading-lg text-[#000000]">Educator / Edtech Onboarding</h1>
        <p className="type-body-md text-[#545d68]">
          Submit institute verification, bank settlement details, and KYC documents for Admin approval.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-7 rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 space-y-4">
          <div className="floating-field">
            <label htmlFor="eo-inst" className="floating-label">Institute / Collective name</label>
            <input id="eo-inst" required value={instituteName} onChange={(e) => setInstituteName(e.target.value)} className="floating-input" />
          </div>
          <div className="floating-field">
            <label htmlFor="eo-app" className="floating-label">Lead educator name</label>
            <input id="eo-app" required value={applicantName} onChange={(e) => setApplicantName(e.target.value)} className="floating-input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="floating-field">
              <label htmlFor="eo-email" className="floating-label">Official email</label>
              <input id="eo-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="floating-input" />
            </div>
            <div className="floating-field">
              <label htmlFor="eo-bank" className="floating-label">Bank account last 4</label>
              <input id="eo-bank" maxLength={4} value={bankLast4} onChange={(e) => setBankLast4(e.target.value)} className="floating-input" />
            </div>
          </div>
          <div className="floating-field">
            <label htmlFor="eo-subj" className="floating-label">Subjects taught</label>
            <input id="eo-subj" value={subjects} onChange={(e) => setSubjects(e.target.value)} className="floating-input" />
          </div>
          <FileUploader label="Upload PAN / GST / Institute KYC (Mock)" onUploaded={(n) => setKycDocName(n)} />
          <label className="flex items-center gap-2 type-ui-md text-[#000000]">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="accent-[#000000] w-4 h-4" />
            <span>I accept the Yukti IAS educator marketplace agreement (15% demo commission).</span>
          </label>
          {submitted && (
            <p className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000]">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Application submitted — visible in Admin Educators queue.</span>
            </p>
          )}
          <button type="submit" className="button-primary w-full">Submit application</button>
        </form>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="type-heading-md text-[#000000]">Application statuses</h2>
          {applications.map((app) => (
            <div key={app.id} className="rounded-[12px] border border-[#cccccc] p-4 bg-[#ffffff] space-y-1.5">
              <div className="flex justify-between items-center">
                <p className="type-body-strong text-[#000000]">{app.instituteName}</p>
                <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold uppercase text-[#001c64]">
                  {app.status}
                </span>
              </div>
              <p className="type-caption text-[#545d68]">{app.applicantName} • KYC: {app.kycDocName}</p>
              {app.reviewNote && <p className="type-caption text-[#000000]">Note: {app.reviewNote}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EducatorBatchesPage() {
  const batches = useMarketplaceStore((s) => s.batches);
  const [view, setView] = useState<'table' | 'cards'>('table');

  const columns: ColumnDef<Batch>[] = useMemo(
    () => [
      {
        key: 'title',
        header: 'Batch',
        sortable: true,
        sortValue: (b) => b.title,
        render: (b) => (
          <div>
            <p className="type-body-strong text-[#000000]">{b.title}</p>
            <p className="type-caption text-[#545d68]">{b.categoryTag} • {b.language}</p>
          </div>
        ),
      },
      {
        key: 'price',
        header: 'Price',
        sortable: true,
        sortValue: (b) => b.price,
        render: (b) => <span className="type-body-strong text-[#000000]">{formatINR(b.price)}</span>,
      },
      {
        key: 'enrolled',
        header: 'Enrolments',
        sortable: true,
        sortValue: (b) => b.enrolledCount,
        render: (b) => formatIndianNumber(b.enrolledCount),
      },
      {
        key: 'status',
        header: 'Status',
        render: (b) => (
          <span className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] type-ui-small uppercase text-[#001c64]">
            {b.status}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="type-heading-lg text-[#000000]">Batches catalog</h1>
          <p className="type-body-md text-[#545d68]">Manage live, draft, and in-review UPSC cohorts.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex p-1 bg-[#f0f2f9] rounded-full border border-[#cccccc]">
            {(['table', 'cards'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setView(m)}
                className={`px-3.5 py-1.5 rounded-full type-caption font-bold capitalize cursor-pointer ${
                  view === m ? 'bg-[#000000] text-[#ffffff]' : 'text-[#000000]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <Link to="/educator/batches/new" className="button-primary !py-2.5 !px-5 inline-flex items-center gap-2">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create batch</span>
          </Link>
        </div>
      </div>

      {view === 'table' ? (
        <DataTable
          rows={batches}
          columns={columns}
          searchPlaceholder="Filter batches..."
          searchFilter={(b, q) => b.title.toLowerCase().includes(q) || b.stage.toLowerCase().includes(q)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {batches.map((b) => (
            <div key={b.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] space-y-3">
              <img src={b.thumbnail400 || b.image} alt={b.title} className="aspect-[4/3] w-full rounded-[12px] object-cover" />
              <div className="flex justify-between items-center">
                <span className="px-2 py-0.5 rounded-[6px] bg-[#f0f2f9] type-caption font-bold uppercase">{b.status}</span>
                <span className="type-body-strong">{formatINR(b.price)}</span>
              </div>
              <h2 className="type-body-strong text-[#000000]">{b.title}</h2>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const WIZARD_STEPS = [
  'Basics',
  'Pricing & Refund',
  'Syllabus',
  'Schedule',
  'Content',
  'FAQs',
  'Cover Image',
  'Preview & Submit',
] as const;

function EducatorBatchWizard() {
  const navigate = useNavigate();
  const createOrUpdateBatch = useMarketplaceStore((s) => s.createOrUpdateBatch);

  const [stepIdx, setStepIdx] = useState(0);
  const [title, setTitle] = useState('Yukti Science & Tech Sprint 2027');
  const [stage, setStage] = useState<ExamStage>('Prelims');
  const [language, setLanguage] = useState<BatchLanguage>('Hindi+English');
  const [price, setPrice] = useState('1999');
  const [mrp, setMrp] = useState('4999');
  const [refundPolicy, setRefundPolicy] = useState('7-day 100% refund if under 3 classes watched.');
  const [chapterTitle, setChapterTitle] = useState('Space, Biotech & AI Governance');
  const [schedTopic, setSchedTopic] = useState('ISRO Missions & Launch Vehicles');
  const [faqQ, setFaqQ] = useState('Are PYQs covered inside the lectures?');
  const [faqA, setFaqA] = useState('Yes, 2013–2026 UPSC Science & Tech PYQs are integrated.');
  const [image, setImage] = useState(IMAGE_CHOICES[0].value);

  const handlePublish = () => {
    const p = Math.max(499, Number(price) || 1999);
    const m = Math.max(p, Number(mrp) || 4999);
    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-3)}`;
    createOrUpdateBatch({
      id: `batch-${Date.now()}`,
      slug,
      title,
      subtitle: 'Educator wizard submission awaiting Admin approval.',
      featured: false,
      stage,
      categoryTag: stage,
      subject: stage,
      language,
      mode: 'Live + Recorded',
      statusChip: 'Pending',
      targetBadge: 'UPSC 2027',
      startDate: '01 Mar 2027',
      validity: '12 Months',
      duration: '60h Live',
      price: p,
      mrp: m,
      discountPercent: Math.round(((m - p) / m) * 100),
      rating: 4.9,
      reviewsCount: 0,
      enrolledCount: 0,
      educatorId: 'edu-arjun',
      educatorIds: ['edu-arjun'],
      instituteName: 'Samhita Prep',
      image,
      thumbnail400: image.replace('.webp', '-400.webp'),
      status: 'pending',
      refundPolicy,
      inclusions: {
        liveAndRecorded: true,
        classNotesPdf: true,
        dppsWithSolutions: true,
        prelimsMainsTests: true,
        doubtSupport24h: true,
        answerEvaluation: false,
        mentorConnect: false,
      },
      highlights: ['Live + recorded archive', 'DPPs & Notes PDFs'],
      weeklySchedule: {
        thisWeek: [
          { date: 'Mon, 01 Mar', time: '06:00 PM', subject: stage, topic: schedTopic, educator: 'Arjun Deshmukh' },
        ],
        nextWeek: [],
      },
      syllabus: [
        {
          id: 'syl-wiz-1',
          subject: stage,
          totalHours: 60,
          chapters: [
            {
              id: 'ch-wiz-1',
              title: chapterTitle,
              lecturesCount: 12,
              dppsCount: 12,
              notesCount: 12,
              testsCount: 2,
              topics: [schedTopic],
            },
          ],
        },
      ],
      demoLectures: [],
      updates: [],
      reviews: [],
      faqs: [{ q: faqQ, a: faqA }, { q: 'What is the refund policy?', a: refundPolicy }],
      compareSpecs: {
        liveClasses: '60h Live',
        recordedArchive: '12 months',
        tests: '6 Sectional tests',
        notes: 'PDF handouts + DPPs',
        mentorship: 'Q&A threads',
        doubtSupport: '24h doubt board',
      },
    });
    navigate('/educator/batches');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="type-heading-lg text-[#000000]">Create Batch Wizard</h1>
          <p className="type-caption text-[#545d68]">Draft autosaved locally • Step {stepIdx + 1} of {WIZARD_STEPS.length}</p>
        </div>
        <Link to="/educator/batches" className="button-outlined !py-2 !px-4">Cancel</Link>
      </div>

      {/* Stepper */}
      <div className="flex flex-wrap gap-2">
        {WIZARD_STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStepIdx(idx)}
            className={`px-3 py-1.5 rounded-[4px] border type-caption font-bold cursor-pointer ${
              stepIdx === idx ? 'bg-[#000000] text-[#ffffff] border-[#000000]' : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
            }`}
          >
            {idx + 1}. {label}
          </button>
        ))}
      </div>

      <div className="rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 space-y-5">
        {stepIdx === 0 && (
          <div className="space-y-4">
            <div className="floating-field">
              <label htmlFor="wiz-title" className="floating-label">Batch title</label>
              <input id="wiz-title" value={title} onChange={(e) => setTitle(e.target.value)} className="floating-input" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <select value={stage} onChange={(e) => setStage(e.target.value as ExamStage)} className="input-plain px-3">
                <option value="Prelims">Prelims</option>
                <option value="Mains">Mains</option>
                <option value="Foundation">Foundation</option>
                <option value="Optional">Optional</option>
              </select>
              <select value={language} onChange={(e) => setLanguage(e.target.value as BatchLanguage)} className="input-plain px-3">
                <option value="Hindi+English">Hindi+English</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
          </div>
        )}

        {stepIdx === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="floating-field">
                <label htmlFor="wiz-price" className="floating-label">Offer price (INR)</label>
                <input id="wiz-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="floating-input" />
              </div>
              <div className="floating-field">
                <label htmlFor="wiz-mrp" className="floating-label">MRP (INR)</label>
                <input id="wiz-mrp" type="number" value={mrp} onChange={(e) => setMrp(e.target.value)} className="floating-input" />
              </div>
            </div>
            <div className="floating-field">
              <label htmlFor="wiz-refund" className="floating-label">Configurable refund policy</label>
              <input id="wiz-refund" value={refundPolicy} onChange={(e) => setRefundPolicy(e.target.value)} className="floating-input" />
            </div>
          </div>
        )}

        {stepIdx === 2 && (
          <div className="floating-field">
            <label htmlFor="wiz-chap" className="floating-label">Primary syllabus module</label>
            <input id="wiz-chap" value={chapterTitle} onChange={(e) => setChapterTitle(e.target.value)} className="floating-input" />
          </div>
        )}

        {stepIdx === 3 && (
          <div className="floating-field">
            <label htmlFor="wiz-sched" className="floating-label">Week 1 opening lecture topic</label>
            <input id="wiz-sched" value={schedTopic} onChange={(e) => setSchedTopic(e.target.value)} className="floating-input" />
          </div>
        )}

        {stepIdx === 4 && (
          <FileUploader label="Attach sample syllabus PDF or lecture video" onUploaded={() => {}} />
        )}

        {stepIdx === 5 && (
          <div className="space-y-3">
            <div className="floating-field">
              <label htmlFor="wiz-fq" className="floating-label">FAQ Question</label>
              <input id="wiz-fq" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} className="floating-input" />
            </div>
            <div className="floating-field">
              <label htmlFor="wiz-fa" className="floating-label">FAQ Answer</label>
              <input id="wiz-fa" value={faqA} onChange={(e) => setFaqA(e.target.value)} className="floating-input" />
            </div>
          </div>
        )}

        {stepIdx === 6 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {IMAGE_CHOICES.map((img) => (
              <button
                key={img.value}
                type="button"
                onClick={() => setImage(img.value)}
                className={`p-2 rounded-[12px] border text-left cursor-pointer ${
                  image === img.value ? 'border-[#000000] bg-[#ffffff] ring-2 ring-[#000000]' : 'border-[#cccccc] bg-[#ffffff]'
                }`}
              >
                <img src={img.value} alt={img.label} className="aspect-[4/3] w-full rounded-[6px] object-cover" />
                <p className="type-caption font-bold mt-1.5">{img.label}</p>
              </button>
            ))}
          </div>
        )}

        {stepIdx === 7 && (
          <div className="bg-[#ffffff] rounded-[12px] border border-[#000000] p-5 space-y-2">
            <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
              Preview as student
            </span>
            <h2 className="type-heading-md text-[#000000]">{title}</h2>
            <p className="type-ui-md text-[#545d68]">{stage} • {language} • {formatINR(Number(price) || 1999)}</p>
            <p className="type-caption text-[#545d68]">Refund policy: {refundPolicy}</p>
          </div>
        )}

        <div className="flex justify-between pt-3 border-t border-[#cccccc]">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="button-outlined !py-2 !px-5 disabled:opacity-40"
          >
            Previous
          </button>
          {stepIdx < WIZARD_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => i + 1)}
              className="button-primary !py-2 !px-6"
            >
              Next step
            </button>
          ) : (
            <button type="button" onClick={handlePublish} className="button-primary !py-2 !px-6">
              Submit for admin review
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
