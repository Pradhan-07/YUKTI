import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  Play,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  getLecturesForBatch,
  getTestsForBatch,
  triggerMockAssetDownload,
} from '../lib/studyHelpers';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import type { PracticeTest } from '../types';

type StudyTab = 'classes' | 'schedule' | 'tests' | 'announcements';

export function StudyBatchPage() {
  const { batchId } = useParams<{ batchId: string }>();

  const batches = useMarketplaceStore((s) => s.batches);
  const completedLectureIds = useMarketplaceStore((s) => s.completedLectureIds);
  const testAttempts = useMarketplaceStore((s) => s.testAttempts);
  const submitTestAttempt = useMarketplaceStore((s) => s.submitTestAttempt);

  const batch = useMemo(
    () => batches.find((b) => b.id === batchId || b.slug === batchId),
    [batches, batchId]
  );

  const lectures = useMemo(() => (batch ? getLecturesForBatch(batch) : []), [batch]);
  const tests = useMemo(() => (batch ? getTestsForBatch(batch) : []), [batch]);

  const subjects = useMemo(
    () => Array.from(new Set(lectures.map((l) => l.subject))),
    [lectures]
  );

  const [activeTab, setActiveTab] = useState<StudyTab>('classes');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [activeTest, setActiveTest] = useState<PracticeTest | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showSolutionsFor, setShowSolutionsFor] = useState<string | null>(null);

  const chartData = useMemo(() => {
    const attempt = tests[0] ? testAttempts[tests[0].id] : undefined;
    if (!attempt || !tests[0]) {
      return [
        { subject: 'Polity', accuracy: 80 },
        { subject: 'Economy', accuracy: 65 },
        { subject: 'History', accuracy: 75 },
        { subject: 'Geography', accuracy: 70 },
      ];
    }
    const bySubj: Record<string, { ok: number; total: number }> = {};
    tests[0].questions.forEach((q) => {
      if (!bySubj[q.subject]) bySubj[q.subject] = { ok: 0, total: 0 };
      bySubj[q.subject].total += 1;
      if (attempt.answers[q.id] === q.correctIndex) bySubj[q.subject].ok += 1;
    });
    return Object.entries(bySubj).map(([subject, stat]) => ({
      subject,
      accuracy: Math.round((stat.ok / stat.total) * 100),
    }));
  }, [tests, testAttempts]);

  if (!batch) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="type-heading-lg text-[#000000]">Batch not found</h1>
        <Link to="/study" className="button-primary px-6 py-3 inline-flex items-center">
          Back to My study
        </Link>
      </div>
    );
  }

  const completedCount = lectures.filter((l) => completedLectureIds.includes(l.id)).length;
  const progressPercent = lectures.length ? Math.round((completedCount / lectures.length) * 100) : 0;

  const filteredLectures =
    selectedSubject === 'All'
      ? lectures
      : lectures.filter((l) => l.subject === selectedSubject);

  const groupedByChapter = filteredLectures.reduce<Record<string, typeof lectures>>((acc, lec) => {
    if (!acc[lec.chapterTitle]) acc[lec.chapterTitle] = [];
    acc[lec.chapterTitle].push(lec);
    return acc;
  }, {});

  const handleSubmitTest = (test: PracticeTest) => {
    let correct = 0;
    test.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const score = correct * 2;
    const accuracyPercent = Math.round((correct / test.questions.length) * 100);
    submitTestAttempt({
      testId: test.id,
      score,
      totalMarks: test.totalMarks,
      accuracyPercent,
      answers,
      completedAt: new Date().toISOString(),
    });
    setShowSolutionsFor(test.id);
    setActiveTest(null);
  };

  return (
    <div className="bg-[#f0f2f9] min-h-[calc(100vh-64px)]">
      <section className="bg-[#60cdff] text-[#000000] py-8 sm:py-12 border-b border-[#cccccc]">
        <div className="container-page space-y-6">
          <Link
            to="/study"
            className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to My study</span>
          </Link>

          {/* Batch Progress Header */}
          <div className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-[6px] bg-[#f0f2f9] text-[#001c64] type-ui-small">
                  {batch.categoryTag}
                </span>
                <span className="px-3 py-1 rounded-[6px] bg-[#f0f2f9] text-[#000000] type-ui-small">
                  {batch.language}
                </span>
              </div>
              <h1 className="type-heading-lg text-[#000000]">{batch.title}</h1>
              <p className="type-body-md text-[#545d68]">
                {batch.instituteName} • Validity: {batch.validity}
              </p>
            </div>

            <div className="min-w-[240px] bg-[#f0f2f9] p-4 rounded-[12px] border border-[#cccccc] space-y-2">
              <div className="flex items-center justify-between">
                <span className="type-body-strong text-[#000000]">Course progress</span>
                <span className="type-heading-md text-[#000000]">{progressPercent}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#ffffff] border border-[#cccccc] overflow-hidden">
                <div
                  className="h-full bg-[#000000] rounded-full transition-all"
                  style={{ width: `${Math.max(4, progressPercent)}%` }}
                />
              </div>
              <p className="type-caption text-[#545d68]">
                {completedCount} of {lectures.length} lectures marked complete
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-8 space-y-8">
        {/* Study Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#cccccc] pb-4">
          {([
            { id: 'classes', label: 'All classes' },
            { id: 'schedule', label: 'Weekly schedule' },
            { id: 'tests', label: 'Tests' },
            { id: 'announcements', label: 'Announcements' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-full type-ui-md font-bold whitespace-nowrap cursor-pointer min-h-[44px] border ${
                activeTab === tab.id
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                  : 'bg-[#ffffff] text-[#000000] border-[#cccccc] hover:border-[#000000]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ALL CLASSES */}
        {activeTab === 'classes' && (
          <div className="space-y-6">
            {/* Subject Filter Cards */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubject('All')}
                className={`px-4 py-2 min-h-[44px] rounded-[4px] type-ui-md font-bold cursor-pointer border ${
                  selectedSubject === 'All'
                    ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                    : 'bg-[#ffffff] text-[#000000] border-[#cccccc]'
                }`}
              >
                All subjects ({lectures.length})
              </button>
              {subjects.map((subj) => {
                const count = lectures.filter((l) => l.subject === subj).length;
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSelectedSubject(subj)}
                    className={`px-4 py-2 min-h-[44px] rounded-[4px] type-ui-md font-bold cursor-pointer border ${
                      selectedSubject === subj
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                        : 'bg-[#ffffff] text-[#000000] border-[#cccccc]'
                    }`}
                  >
                    {subj} ({count})
                  </button>
                );
              })}
            </div>

            {/* Chapter Groups & Lecture Rows */}
            <div className="space-y-6">
              {Object.entries(groupedByChapter).map(([chapterTitle, chapterLectures]) => (
                <div key={chapterTitle} className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] overflow-hidden">
                  <div className="px-6 py-4 bg-[#ffffff] border-b border-[#cccccc] flex items-center justify-between">
                    <h2 className="type-card-title text-[#000000]">{chapterTitle}</h2>
                    <span className="type-caption text-[#545d68]">
                      {chapterLectures.length} lectures
                    </span>
                  </div>

                  <div className="divide-y divide-[#cccccc]">
                    {chapterLectures.map((lec) => {
                      const isDone = completedLectureIds.includes(lec.id);
                      return (
                        <div
                          key={lec.id}
                          className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="type-caption text-[#545d68]">
                                {lec.subject} • {lec.dateLabel} • {lec.duration}
                              </span>
                              {isDone && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
                                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  Completed
                                </span>
                              )}
                            </div>
                            <Link
                              to={`/study/${batch.id}/watch/${lec.id}`}
                              className="type-body-strong text-[#000000] hover:underline block"
                            >
                              {lec.title}
                            </Link>
                            <p className="type-caption text-[#545d68]">Educator: {lec.educator}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={`/study/${batch.id}/watch/${lec.id}`}
                              className="button-capsule !py-2 !px-4 type-ui-md inline-flex items-center gap-1.5"
                            >
                              <Play className="w-3.5 h-3.5 fill-[#ffffff]" aria-hidden="true" />
                              <span>Video</span>
                            </Link>

                            {lec.hasNotesPdf && (
                              <button
                                type="button"
                                onClick={() =>
                                  triggerMockAssetDownload(
                                    `${lec.id}-class-notes.txt`,
                                    `${lec.title} — Class Notes\n\nKey Takeaways:\n- ${lec.summaryPoints.join('\n- ')}`
                                  )
                                }
                                className="button-capsule-outlined !py-2 !px-3.5 type-ui-md inline-flex items-center gap-1.5"
                              >
                                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Notes (PDF)</span>
                              </button>
                            )}

                            {lec.hasDpp && (
                              <button
                                type="button"
                                onClick={() =>
                                  triggerMockAssetDownload(
                                    `${lec.id}-dpp.txt`,
                                    `${lec.title} — Daily Practice Problems (15 MCQs)\n\n1. Sample UPSC Prelims question on ${lec.subject}.\nAnswer key & explanation included.`
                                  )
                                }
                                className="button-capsule-outlined !py-2 !px-3.5 type-ui-md"
                              >
                                DPP
                              </button>
                            )}

                            {lec.hasDppVideo && (
                              <Link
                                to={`/study/${batch.id}/watch/${lec.id}?mode=dpp`}
                                className="button-capsule-outlined !py-2 !px-3.5 type-ui-md"
                              >
                                DPP video
                              </Link>
                            )}

                            <button
                              type="button"
                              aria-label={`Download offline bundle for ${lec.title}`}
                              onClick={() =>
                                triggerMockAssetDownload(
                                  `${lec.id}-bundle.txt`,
                                  `Offline Bundle: ${lec.title}\nEducator: ${lec.educator}`
                                )
                              }
                              className="w-11 h-11 rounded-full bg-[#f0f2f9] border border-[#cccccc] hover:border-[#000000] inline-flex items-center justify-center cursor-pointer"
                            >
                              <Download className="w-4 h-4 text-[#000000]" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: WEEKLY SCHEDULE */}
        {activeTab === 'schedule' && (
          <div className="bg-[#ffffff] border border-[#000000] rounded-[16px] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#000000] bg-[#ffffff]">
                  <th className="py-3.5 px-4 type-ui-small uppercase text-[#545d68]">Date</th>
                  <th className="py-3.5 px-4 type-ui-small uppercase text-[#545d68]">Time</th>
                  <th className="py-3.5 px-4 type-ui-small uppercase text-[#545d68]">Subject &amp; Topic</th>
                  <th className="py-3.5 px-4 type-ui-small uppercase text-[#545d68]">Educator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#000000]">
                {[...batch.weeklySchedule.thisWeek, ...batch.weeklySchedule.nextWeek].map((row, i) => (
                  <tr key={i}>
                    <td className="py-3.5 px-4 type-body-strong text-[#000000]">{row.date}</td>
                    <td className="py-3.5 px-4 type-ui-md text-[#545d68]">{row.time}</td>
                    <td className="py-3.5 px-4">
                      <p className="type-body-strong text-[#000000]">{row.subject}</p>
                      <p className="type-caption text-[#545d68]">{row.topic}</p>
                    </td>
                    <td className="py-3.5 px-4 type-ui-md text-[#000000]">{row.educator}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: TESTS & RECHARTS ANALYSIS */}
        {activeTab === 'tests' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              {tests.map((test) => {
                const attempt = testAttempts[test.id];
                const isTaking = activeTest?.id === test.id;
                const showingSol = showSolutionsFor === test.id;

                return (
                  <div key={test.id} className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-[6px] bg-[#f0f2f9] text-[#001c64] type-ui-small">
                          {test.subject}
                        </span>
                        <h2 className="type-card-title text-[#000000] mt-2">{test.title}</h2>
                        <p className="type-caption text-[#545d68]">
                          {test.questions.length} MCQs • {test.durationMinutes} mins • {test.totalMarks} marks
                        </p>
                      </div>

                      {attempt && (
                        <div className="px-4 py-2 rounded-[12px] bg-[#002991] text-[#ffffff] text-right">
                          <p className="type-caption text-[#60cdff]">Score</p>
                          <p className="type-card-title text-[#ffffff]">
                            {attempt.score}/{attempt.totalMarks} ({attempt.accuracyPercent}%)
                          </p>
                        </div>
                      )}
                    </div>

                    {!isTaking && (
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setAnswers({});
                            setActiveTest(test);
                            setShowSolutionsFor(null);
                          }}
                          className="button-primary px-5 py-2.5"
                        >
                          {attempt ? 'Re-attempt test' : 'Attempt test'}
                        </button>
                        {attempt && (
                          <button
                            type="button"
                            onClick={() => setShowSolutionsFor(showingSol ? null : test.id)}
                            className="button-outlined px-5 py-2.5 inline-flex items-center gap-1.5"
                          >
                            <span>{showingSol ? 'Hide solutions' : 'View solutions'}</span>
                            <ChevronRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Interactive Test Runner */}
                    {isTaking && (
                      <div className="pt-4 border-t border-[#cccccc] space-y-6">
                        {test.questions.map((q, idx) => (
                          <div key={q.id} className="space-y-3">
                            <p className="type-body-strong text-[#000000]">
                              Q{idx + 1}. {q.prompt}
                            </p>
                            <div className="space-y-2">
                              {q.options.map((opt, optIdx) => (
                                <label
                                  key={optIdx}
                                  className={`flex items-start gap-3 p-3 rounded-[8px] border cursor-pointer ${
                                    answers[q.id] === optIdx
                                      ? 'bg-[#f0f2f9] border-[#000000]'
                                      : 'bg-[#ffffff] border-[#cccccc]'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={q.id}
                                    checked={answers[q.id] === optIdx}
                                    onChange={() =>
                                      setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                    }
                                    className="accent-[#000000] mt-1"
                                  />
                                  <span className="type-ui-md text-[#000000]">{opt}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => handleSubmitTest(test)}
                            className="button-primary px-6 py-3"
                          >
                            Submit test
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTest(null)}
                            className="button-outlined px-5 py-3"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Solutions View */}
                    {showingSol && attempt && (
                      <div className="pt-4 border-t border-[#cccccc] space-y-4">
                        <h3 className="type-body-strong text-[#000000]">Detailed solutions</h3>
                        {test.questions.map((q, idx) => {
                          const userPick = attempt.answers[q.id];
                          const isCorrect = userPick === q.correctIndex;
                          return (
                            <div key={q.id} className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-1.5">
                              <p className="type-body-strong text-[#000000]">
                                Q{idx + 1}. {q.prompt}
                              </p>
                              <p className="type-caption text-[#000000] font-bold">
                                {isCorrect ? 'Correct' : 'Incorrect'} • Answer:{' '}
                                {q.options[q.correctIndex]}
                              </p>
                              <p className="type-caption text-[#545d68]">{q.explanation}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Subject Accuracy Chart */}
            <aside className="lg:col-span-5 bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-4">
              <div>
                <h3 className="type-card-title text-[#000000]">Subject accuracy analysis</h3>
                <p className="type-caption text-[#545d68]">
                  Updates automatically when you submit diagnostic tests.
                </p>
              </div>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cccccc" vertical={false} />
                    <XAxis dataKey="subject" tick={{ fill: '#545d68', fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#545d68', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #000000',
                        borderRadius: '8px',
                        color: '#000000',
                      }}
                    />
                    <Bar dataKey="accuracy" fill="#002991" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 4: ANNOUNCEMENTS */}
        {activeTab === 'announcements' && (
          <div className="space-y-3 max-w-3xl">
            {batch.updates.length === 0 ? (
              <p className="type-body-md text-[#545d68]">No announcements yet for this batch.</p>
            ) : (
              batch.updates.map((upd) => (
                <div key={upd.id} className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="px-2.5 py-0.5 rounded-[6px] bg-[#60cdff] type-ui-small text-[#000000]">
                      {upd.tag}
                    </span>
                    <h3 className="type-body-strong text-[#000000]">{upd.title}</h3>
                    <p className="type-body-md text-[#545d68]">{upd.body}</p>
                  </div>
                  <span className="type-caption text-[#545d68] whitespace-nowrap">{upd.date}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
