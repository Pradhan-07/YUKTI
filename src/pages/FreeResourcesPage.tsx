import { useState } from 'react';
import { Check, Download, Flame, Lock } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import { useToast } from '../lib/toastContext';

const DAILY_QUIZ = [
  {
    q: 'Which Constitutional Amendment introduced the Goods and Services Tax (GST) Council?',
    options: ['100th Amendment', '101st Amendment', '102nd Amendment', '104th Amendment'],
    answer: 1,
  },
  {
    q: 'In India, the Monetary Policy Committee (MPC) is chaired by:',
    options: ['Union Finance Minister', 'RBI Governor', 'Chief Economic Advisor', 'NITI Aayog Vice-Chair'],
    answer: 1,
  },
  {
    q: 'Which of the following rivers flows through a rift valley in India?',
    options: ['Narmada', 'Godavari', 'Kaveri', 'Mahanadi'],
    answer: 0,
  },
  {
    q: 'The term "Fiscal Drag" refers to:',
    options: [
      'Reduction in government capital expenditure',
      'Inflation pushing taxpayers into higher tax brackets',
      'Delay in GST compensation to states',
      'Fall in foreign exchange reserves',
    ],
    answer: 1,
  },
  {
    q: 'Which Schedule of the Constitution of India deals with Anti-Defection Law?',
    options: ['Eighth Schedule', 'Ninth Schedule', 'Tenth Schedule', 'Eleventh Schedule'],
    answer: 2,
  },
];

const PYQS = [
  { id: 'pyq-1', year: '2025', paper: 'GS Prelims', topic: 'Polity', question: 'Consider the following statements regarding the Finance Commission of India...' },
  { id: 'pyq-2', year: '2024', paper: 'GS Prelims', topic: 'Economy', question: 'With reference to Digital Public Infrastructure (DPI) in India, consider...' },
  { id: 'pyq-3', year: '2024', paper: 'GS Mains 2', topic: 'Governance', question: 'Discuss the role of Parliamentary Committees in ensuring executive accountability.' },
  { id: 'pyq-4', year: '2023', paper: 'GS Mains 3', topic: 'Environment', question: 'Explain the significance of mangrove ecosystems in coastal climate resilience.' },
];

const SYLLABUS_ITEMS = [
  { id: 'syl-1', label: 'Polity: Preamble, Fundamental Rights & DPSP' },
  { id: 'syl-2', label: 'Economy: Banking, Monetary Policy & Inflation' },
  { id: 'syl-3', label: 'Modern History: 1857 to 1947 Freedom Struggle' },
  { id: 'syl-4', label: 'Geography: Indian Monsoon & Drainage Systems' },
  { id: 'syl-5', label: 'Ethics: Foundational Values & Case Studies' },
];

const NOTES = [
  { id: 'n-1', title: 'Union Budget & Economic Survey 2026 Summary', pages: '42 pages' },
  { id: 'n-2', title: 'Constitutional Amendments Quick Revision', pages: '18 pages' },
  { id: 'n-3', title: 'Environment & Biodiversity Conventions', pages: '28 pages' },
];

export function FreeResourcesPage() {
  const user = useMarketplaceStore((s) => s.user);
  const openLoginModal = useMarketplaceStore((s) => s.openLoginModal);
  const { pushToast } = useToast();

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [yearFilter, setYearFilter] = useState('All');
  const [paperFilter, setPaperFilter] = useState('All');
  const [checkedSyllabus, setCheckedSyllabus] = useState<Record<string, boolean>>({ 'syl-1': true });

  const score = DAILY_QUIZ.reduce((acc, q, i) => (answers[i] === q.answer ? acc + 1 : acc), 0);
  const filteredPyqs = PYQS.filter(
    (p) => (yearFilter === 'All' || p.year === yearFilter) && (paperFilter === 'All' || p.paper === paperFilter)
  );
  const completedCount = Object.values(checkedSyllabus).filter(Boolean).length;

  const handleDownloadNote = (title: string) => {
    if (!user.signedIn) {
      openLoginModal('/free');
      return;
    }
    pushToast({ title: `Downloaded: ${title}` });
  };

  return (
    <div className="bg-[#ffffff]">
      <SEOHead title="Free UPSC Resources — Yukti IAS" description="Daily current affairs quiz, PYQ library, syllabus tracker, and free revision notes." />

      <section className="surface-sky border-b border-[#000000] py-14">
        <div className="container-page space-y-3">
          <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
            Free resources hub
          </span>
          <h1 className="type-heading-xl text-[#000000]">Daily UPSC practice, free for every aspirant</h1>
          <p className="type-body-lg text-[#000000] max-w-[680px]">
            Attempt the 5-question daily quiz, filter Previous Year Questions, and track your GS syllabus. Demo content.
          </p>
        </div>
      </section>

      <section className="container-page py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Daily Quiz */}
        <div className="lg:col-span-7 rounded-[16px] border border-[#000000] bg-[#ffffff] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="type-heading-md text-[#000000]">Daily Current Affairs Quiz (5 Qs)</h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0f2f9] border border-[#cccccc] type-ui-small text-[#000000]">
              <Flame className="w-4 h-4" aria-hidden="true" />
              {quizSubmitted ? 'Streak: 4 days' : 'Streak: 3 days'}
            </span>
          </div>

          <div className="space-y-5">
            {DAILY_QUIZ.map((item, qIdx) => (
              <div key={item.q} className="space-y-2 pb-4 border-b border-[#cccccc] last:border-b-0">
                <p className="type-body-strong text-[#000000]">
                  {qIdx + 1}. {item.q}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options.map((opt, oIdx) => {
                    const selected = answers[qIdx] === oIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className={`p-3 rounded-[8px] text-left type-ui-md border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                            : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:border-[#000000]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {!quizSubmitted ? (
              <button
                type="button"
                onClick={() => setQuizSubmitted(true)}
                className="btn-primary"
              >
                Submit quiz
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <p className="type-body-strong text-[#000000]">
                  Score: {score} / {DAILY_QUIZ.length}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="btn-outlined"
                >
                  Retake
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Syllabus Tracker + Notes */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="type-heading-md text-[#000000]">Syllabus tracker</h2>
              <span className="type-ui-small text-[#000000]">
                {completedCount}/{SYLLABUS_ITEMS.length} done
              </span>
            </div>
            <div className="space-y-2">
              {SYLLABUS_ITEMS.map((item) => {
                const checked = !!checkedSyllabus[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCheckedSyllabus((prev) => ({ ...prev, [item.id]: !checked }))}
                    className="w-full p-3 rounded-[8px] bg-[#ffffff] border border-[#cccccc] flex items-center gap-3 text-left cursor-pointer hover:border-[#000000]"
                  >
                    <span className={`w-5 h-5 rounded-[4px] border flex items-center justify-center ${checked ? 'bg-[#000000] border-[#000000] text-[#ffffff]' : 'border-[#929496]'}`}>
                      {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                    <span className={`type-ui-md ${checked ? 'line-through text-[#545d68]' : 'text-[#000000]'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-6 space-y-4">
            <h2 className="type-heading-md text-[#000000]">Downloadable notes</h2>
            <p className="type-caption text-[#545d68]">
              {user.signedIn ? 'Signed in — instant PDF access.' : 'Sign in with Google to unlock free PDFs.'}
            </p>
            <div className="space-y-3">
              {NOTES.map((note) => (
                <div key={note.id} className="p-3.5 rounded-[12px] bg-[#f0f2f9] flex items-center justify-between gap-3">
                  <div>
                    <p className="type-body-strong text-[#000000]">{note.title}</p>
                    <p className="type-caption text-[#545d68]">{note.pages}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadNote(note.title)}
                    className="btn-capsule shrink-0"
                  >
                    {user.signedIn ? <Download className="w-4 h-4" aria-hidden="true" /> : <Lock className="w-4 h-4" aria-hidden="true" />}
                    {user.signedIn ? 'PDF' : 'Unlock'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PYQ Library */}
      <section className="surface-soft-cloud border-t border-[#cccccc] py-14">
        <div className="container-page space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="type-heading-md text-[#000000]">PYQ Library</h2>
            <div className="flex flex-wrap gap-2">
              {['All', '2025', '2024', '2023'].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setYearFilter(yr)}
                  className={`chip-link ${yearFilter === yr ? 'bg-[#000000] text-[#ffffff]' : ''}`}
                >
                  {yr}
                </button>
              ))}
              {['All', 'GS Prelims', 'GS Mains 2', 'GS Mains 3'].map((pp) => (
                <button
                  key={pp}
                  type="button"
                  onClick={() => setPaperFilter(pp)}
                  className={`chip-link ${paperFilter === pp ? 'bg-[#000000] text-[#ffffff]' : ''}`}
                >
                  {pp}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPyqs.map((pyq) => (
              <div key={pyq.id} className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#f0f2f9] type-ui-small text-[#000000]">{pyq.year}</span>
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#f0f2f9] type-ui-small text-[#000000]">{pyq.paper}</span>
                  <span className="type-caption text-[#545d68]">{pyq.topic}</span>
                </div>
                <p className="type-body-md text-[#000000]">{pyq.question}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
