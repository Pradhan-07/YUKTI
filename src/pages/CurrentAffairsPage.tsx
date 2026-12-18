import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, CheckCircle2 } from 'lucide-react';
import { initialExtraData } from '../data';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function CurrentAffairsPage() {
  const bookmarks = useMarketplaceStore((s) => s.currentAffairsBookmarks);
  const toggleBookmark = useMarketplaceStore((s) => s.toggleCurrentAffairBookmark);

  const [selectedDate, setSelectedDate] = useState<'All' | '2026-12-18' | '2026-12-17'>('All');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const items = initialExtraData.currentAffairs.filter((item) =>
    selectedDate === 'All' ? true : item.date === selectedDate
  );

  return (
    <div className="bg-[#ffffff] py-8 sm:py-12 min-h-[calc(100vh-72px)]">
      <div className="container-page space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#cccccc] pb-6">
          <div>
            <Link to="/study" className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] mb-2">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Study Home</span>
            </Link>
            <h1 className="type-heading-lg text-[#000000]">Daily Current Affairs Briefs</h1>
            <p className="type-body-md text-[#545d68]">
              Tagged by GS paper and Prelims/Mains relevance with instant practice MCQs.
            </p>
          </div>

          <div className="flex gap-2">
            {(['All', '2026-12-18', '2026-12-17'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDate(d)}
                className={`chip-link px-4 py-2 border ${
                  selectedDate === d
                    ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                    : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                }`}
              >
                {d === 'All' ? 'All dates' : d}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {items.map((ca) => {
            const isSaved = bookmarks.includes(ca.id);
            const picked = quizAnswers[ca.id];
            const answered = picked !== undefined;
            const correct = picked === ca.quizQuestion.correctIndex;

            return (
              <article key={ca.id} className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
                        {ca.relevance}
                      </span>
                      <span className="type-caption text-[#545d68]">{ca.date}</span>
                      {ca.tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 rounded-[4px] bg-[#f0f2f9] type-caption text-[#001c64] font-bold">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h2 className="type-heading-md text-[#000000]">{ca.title}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(ca.id)}
                    className={`px-3.5 py-2 rounded-full border type-ui-small inline-flex items-center gap-1.5 cursor-pointer ${
                      isSaved ? 'bg-[#000000] text-[#ffffff] border-[#000000]' : 'bg-[#ffffff] text-[#000000] border-[#929496]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isSaved ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>
                </div>

                <p className="type-body-md text-[#545d68]">{ca.summary}</p>

                <div className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-3">
                  <p className="type-ui-small uppercase text-[#545d68]">Quick Prelims Check</p>
                  <p className="type-body-strong text-[#000000]">{ca.quizQuestion.prompt}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ca.quizQuestion.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswers((p) => ({ ...p, [ca.id]: idx }))}
                        className={`p-3 rounded-[4px] border text-left type-ui-md cursor-pointer ${
                          picked === idx
                            ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                            : 'bg-[#ffffff] text-[#000000] border-[#929496]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {answered && (
                    <p className="inline-flex items-start gap-2 type-ui-md text-[#000000] pt-1">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                      <span>
                        <strong>{correct ? 'Correct.' : 'Review:'}</strong> {ca.quizQuestion.explanation}
                      </span>
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
