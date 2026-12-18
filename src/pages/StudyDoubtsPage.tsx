import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Paperclip } from 'lucide-react';
import { PhotoCard } from '../components/PhotoCard';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function StudyDoubtsPage() {
  const batches = useMarketplaceStore((s) => s.batches);
  const enrolledBatchIds = useMarketplaceStore((s) => s.enrolledBatchIds);
  const doubts = useMarketplaceStore((s) => s.doubts);
  const addDoubt = useMarketplaceStore((s) => s.addDoubt);

  const enrolledBatches = batches.filter((b) => enrolledBatchIds.includes(b.id));
  const [selectedBatchId, setSelectedBatchId] = useState(enrolledBatches[0]?.id ?? batches[0]?.id ?? '');
  const [subject, setSubject] = useState('Indian Polity');
  const [question, setQuestion] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [filter, setFilter] = useState<'All' | 'Open' | 'Answered'>('All');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    const batch = batches.find((b) => b.id === selectedBatchId);
    addDoubt({
      batchId: selectedBatchId,
      batchTitle: batch?.title ?? 'UPSC Batch',
      subject,
      question,
      attachmentName: attachmentName || undefined,
    });
    setQuestion('');
    setAttachmentName('');
  };

  const visibleDoubts = doubts.filter((d) => (filter === 'All' ? true : d.status === filter));

  return (
    <div>
      <section className="bg-[#60cdff] text-[#000000] py-10 sm:py-12">
        <div className="container-page max-w-[1040px] space-y-2">
          <Link
            to="/study"
            className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to My study</span>
          </Link>
          <h1 className="type-heading-xl text-[#000000]">Doubt board</h1>
          <p className="type-body-lg text-[#000000] max-w-2xl">
            Ask concept or answer-writing doubts with optional image attachments. Subject faculty reply within 24 hours.
          </p>
        </div>
      </section>

      <section className="bg-[#f0f2f9] py-12 sm:py-16 min-h-[calc(100vh-220px)]">
        <div className="container-page max-w-[1040px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Ask Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-5 bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-4">
              <h2 className="type-card-title text-[#000000]">Ask a doubt</h2>

              <div>
                <label htmlFor="dbt-batch" className="block type-caption text-[#545d68] mb-1.5">
                  Batch
                </label>
                <select
                  id="dbt-batch"
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                  className="input-plain w-full px-3.5 py-2.5 type-ui-md"
                >
                  {(enrolledBatches.length > 0 ? enrolledBatches : batches.slice(0, 4)).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="dbt-subject" className="block type-caption text-[#545d68] mb-1.5">
                  Subject
                </label>
                <input
                  id="dbt-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="input-plain w-full px-3.5 py-2.5 type-ui-md"
                />
              </div>

              <div>
                <label htmlFor="dbt-question" className="block type-caption text-[#545d68] mb-1.5">
                  Your question
                </label>
                <textarea
                  id="dbt-question"
                  rows={4}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Paste the MCQ statement or explain where you're stuck..."
                  className="input-plain w-full p-3.5 type-ui-md min-h-[110px]"
                />
              </div>

              <div>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#f0f2f9] border border-[#cccccc] hover:border-[#000000] type-caption font-bold text-[#000000] cursor-pointer">
                  <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{attachmentName ? attachmentName : 'Attach question screenshot'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setAttachmentName(e.target.files?.[0]?.name ?? '')}
                  />
                </label>
              </div>

              <button type="submit" className="button-primary w-full py-3">
                Submit doubt
              </button>
            </form>

            {/* My Doubts List */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="type-card-title text-[#000000]">My doubts ({visibleDoubts.length})</h2>
                <div className="flex gap-2">
                  {(['All', 'Open', 'Answered'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilter(tab)}
                      className={`px-3.5 py-1.5 min-h-[44px] rounded-[4px] type-caption font-bold cursor-pointer border ${
                        filter === tab
                          ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                          : 'bg-[#ffffff] text-[#000000] border-[#cccccc]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {visibleDoubts.length === 0 ? (
                <div className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-8 text-center space-y-3">
                  <div className="max-w-[240px] mx-auto">
                    <PhotoCard
                      src="/images/empty-doubts.webp"
                      alt="No doubts in this filter"
                      surface="sky"
                      aspect="4/3"
                      rounded="all"
                    />
                  </div>
                  <p className="type-body-md text-[#545d68]">No doubts matching this filter.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleDoubts.map((d) => (
                    <article key={d.id} className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="type-caption text-[#545d68]">
                          {d.batchTitle} • {d.subject}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-[#f0f2f9] border border-[#cccccc] text-[#000000] type-ui-small">
                          {d.status === 'Answered' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {d.status} • {d.slaNote}
                        </span>
                      </div>

                      <p className="type-body-md text-[#000000]">{d.question}</p>

                      {d.attachmentName && (
                        <p className="type-caption text-[#545d68]">Attachment: {d.attachmentName}</p>
                      )}

                      {d.answer && (
                        <div className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-1">
                          <p className="type-caption text-[#000000] font-bold">
                            Reply by {d.answeredBy ?? 'Subject Faculty'}
                          </p>
                          <p className="type-body-md text-[#545d68]">{d.answer}</p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
