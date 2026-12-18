import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Flag } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { initialStudyData } from '../data';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function TestSeriesPage() {
  const testAttempts = useMarketplaceStore((s) => s.testAttempts);
  const submitTestAttempt = useMarketplaceStore((s) => s.submitTestAttempt);

  const tests = initialStudyData.tests;
  const [selectedTestId, setSelectedTestId] = useState<string>(tests[0].id);
  const [mode, setMode] = useState<'list' | 'instructions' | 'attempt' | 'result'>('list');
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [lang, setLang] = useState<'English' | 'Hindi'>('English');

  const activeTest = tests.find((t) => t.id === selectedTestId) ?? tests[0];
  const attempt = testAttempts[activeTest.id];
  const currentQ = activeTest.questions[qIndex];

  const analysisData = (() => {
    const bySubj: Record<string, { ok: number; total: number }> = {};
    activeTest.questions.forEach((q) => {
      if (!bySubj[q.subject]) bySubj[q.subject] = { ok: 0, total: 0 };
      bySubj[q.subject].total += 1;
      if (attempt?.answers[q.id] === q.correctIndex) bySubj[q.subject].ok += 1;
    });
    return Object.entries(bySubj).map(([subject, stat]) => ({
      subject,
      you: attempt ? Math.round((stat.ok / stat.total) * 100) : 70,
      topperAvg: 85,
    }));
  })();

  const handleFinish = () => {
    let ok = 0;
    activeTest.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) ok += 1;
    });
    const accuracyPercent = Math.round((ok / activeTest.questions.length) * 100);
    submitTestAttempt({
      testId: activeTest.id,
      score: ok * 2,
      totalMarks: activeTest.totalMarks,
      accuracyPercent,
      answers,
      completedAt: new Date().toISOString(),
      rank: Math.max(12, 180 - accuracyPercent),
      percentile: Math.min(99, Math.max(45, accuracyPercent + 8)),
    });
    setMode('result');
  };

  return (
    <div className="bg-[#ffffff] py-8 sm:py-12 min-h-[calc(100vh-72px)]">
      <div className="container-page space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#cccccc] pb-6">
          <div>
            <Link to="/study" className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] mb-2">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Study Home</span>
            </Link>
            <h1 className="type-heading-lg text-[#000000]">Prelims &amp; Mains Test Series</h1>
          </div>
          {mode !== 'list' && (
            <button type="button" onClick={() => setMode('list')} className="button-outlined !py-2 !px-5">
              All tests
            </button>
          )}
        </div>

        {mode === 'list' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tests.map((t) => {
              const prev = testAttempts[t.id];
              return (
                <div key={t.id} className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] text-[#001c64] type-ui-small">
                      {t.subject}
                    </span>
                    <span className="inline-flex items-center gap-1 type-caption text-[#545d68]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {t.durationMinutes} min • {t.questions.length} Qs
                    </span>
                  </div>
                  <h2 className="type-heading-md text-[#000000]">{t.title}</h2>
                  {prev && (
                    <p className="type-ui-md text-[#000000] font-bold">
                      Last score: {prev.score}/{prev.totalMarks} ({prev.accuracyPercent}% accuracy)
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTestId(t.id);
                        setAnswers({});
                        setQIndex(0);
                        setMode('instructions');
                      }}
                      className="button-primary !py-2.5 !px-6"
                    >
                      {prev ? 'Re-attempt' : 'Start test'}
                    </button>
                    {prev && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTestId(t.id);
                          setMode('result');
                        }}
                        className="button-outlined !py-2.5 !px-5"
                      >
                        View analysis
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {mode === 'instructions' && (
          <div className="max-w-2xl rounded-[16px] border border-[#000000] p-6 sm:p-8 bg-[#f0f2f9] space-y-5">
            <h2 className="type-heading-md text-[#000000]">{activeTest.title} — Instructions</h2>
            <ul className="space-y-2 type-body-md text-[#000000]">
              <li>• Total questions: {activeTest.questions.length} (2 marks each)</li>
              <li>• Negative marking: −0.66 for incorrect answers (demo simulation)</li>
              <li>• Switch between English and Hindi medium anytime inside the palette</li>
            </ul>
            <button type="button" onClick={() => setMode('attempt')} className="button-primary">
              I am ready — Begin test
            </button>
          </div>
        )}

        {mode === 'attempt' && currentQ && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 rounded-[16px] border border-[#000000] p-6 bg-[#ffffff] space-y-6">
              <div className="flex items-center justify-between border-b border-[#cccccc] pb-4">
                <span className="type-body-strong text-[#000000]">
                  Question {qIndex + 1} of {activeTest.questions.length} ({currentQ.subject})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLang(lang === 'English' ? 'Hindi' : 'English')}
                    className="px-3 py-1.5 rounded-[4px] border border-[#929496] type-caption font-bold cursor-pointer"
                  >
                    Medium: {lang}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFlaggedIds((prev) =>
                        prev.includes(currentQ.id)
                          ? prev.filter((id) => id !== currentQ.id)
                          : [...prev, currentQ.id]
                      )
                    }
                    className={`px-3 py-1.5 rounded-[4px] border type-caption font-bold inline-flex items-center gap-1 cursor-pointer ${
                      flaggedIds.includes(currentQ.id)
                        ? 'bg-[#60cdff] text-[#000000] border-[#000000]'
                        : 'bg-[#ffffff] text-[#000000] border-[#929496]'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Flag</span>
                  </button>
                </div>
              </div>

              <p className="type-body-lg text-[#000000]">{currentQ.prompt}</p>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => (
                  <label
                    key={idx}
                    className={`flex items-start gap-3 p-4 rounded-[4px] border cursor-pointer ${
                      answers[currentQ.id] === idx
                        ? 'bg-[#f0f2f9] border-[#000000]'
                        : 'bg-[#ffffff] border-[#929496]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={currentQ.id}
                      checked={answers[currentQ.id] === idx}
                      onChange={() => setAnswers((p) => ({ ...p, [currentQ.id]: idx }))}
                      className="accent-[#000000] mt-1"
                    />
                    <span className="type-body-md text-[#000000]">{opt}</span>
                  </label>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#cccccc]">
                <button
                  type="button"
                  disabled={qIndex === 0}
                  onClick={() => setQIndex((i) => Math.max(0, i - 1))}
                  className="button-outlined !py-2 !px-5 disabled:opacity-40"
                >
                  Previous
                </button>
                {qIndex < activeTest.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setQIndex((i) => i + 1)}
                    className="button-primary !py-2 !px-6"
                  >
                    Save &amp; next
                  </button>
                ) : (
                  <button type="button" onClick={handleFinish} className="button-primary !py-2 !px-6">
                    Submit test
                  </button>
                )}
              </div>
            </div>

            {/* Question Palette */}
            <aside className="lg:col-span-4 rounded-[16px] border border-[#cccccc] p-5 bg-[#f0f2f9] space-y-4">
              <h3 className="type-body-strong text-[#000000]">Question palette</h3>
              <div className="grid grid-cols-5 gap-2">
                {activeTest.questions.map((q, idx) => {
                  const answered = answers[q.id] !== undefined;
                  const flagged = flaggedIds.includes(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setQIndex(idx)}
                      className={`h-10 rounded-[4px] border type-ui-small cursor-pointer ${
                        idx === qIndex
                          ? 'ring-2 ring-[#000000] font-bold'
                          : ''
                      } ${
                        flagged
                          ? 'bg-[#60cdff] text-[#000000] border-[#000000]'
                          : answered
                            ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                            : 'bg-[#ffffff] text-[#000000] border-[#929496]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <button type="button" onClick={handleFinish} className="button-capsule w-full">
                Submit test now
              </button>
            </aside>
          </div>
        )}

        {mode === 'result' && attempt && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-[16px] bg-[#002991] text-[#ffffff] p-5">
                <p className="type-ui-small uppercase text-[#f0f2f9]">Score</p>
                <p className="type-heading-lg">{attempt.score}/{attempt.totalMarks}</p>
              </div>
              <div className="rounded-[16px] bg-[#000000] text-[#ffffff] p-5">
                <p className="type-ui-small uppercase text-[#cccccc]">Accuracy</p>
                <p className="type-heading-lg">{attempt.accuracyPercent}%</p>
              </div>
              <div className="rounded-[16px] bg-[#60cdff] text-[#000000] p-5 border border-[#000000]">
                <p className="type-ui-small uppercase">Demo Rank</p>
                <p className="type-heading-lg">#{attempt.rank ?? 48}</p>
              </div>
              <div className="rounded-[16px] bg-[#ffffff] text-[#000000] p-5 border border-[#cccccc]">
                <p className="type-ui-small uppercase text-[#545d68]">Percentile</p>
                <p className="type-heading-lg">{attempt.percentile ?? 86}%ile</p>
              </div>
            </div>

            <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-4">
              <h2 className="type-heading-md text-[#000000]">Your accuracy vs Topper average</h2>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysisData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cccccc" vertical={false} />
                    <XAxis dataKey="subject" tick={{ fill: '#000000', fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#545d68', fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="you" name="Your accuracy %" fill="#002991" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="topperAvg" name="Topper avg %" fill="#60cdff" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="type-heading-md text-[#000000]">Solutions review</h2>
              {activeTest.questions.map((q, idx) => {
                const picked = attempt.answers[q.id];
                const ok = picked === q.correctIndex;
                return (
                  <div key={q.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#f0f2f9] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="type-body-strong text-[#000000]">
                        Q{idx + 1}. {q.prompt}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#ffffff] border border-[#000000] type-caption font-bold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {ok ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>
                    <p className="type-ui-md text-[#000000] font-bold">
                      Correct option: {q.options[q.correctIndex]}
                    </p>
                    <p className="type-ui-md text-[#545d68]">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
