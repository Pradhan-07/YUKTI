import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Headphones,
  MessageSquare,
  NotebookPen,
  Pause,
  Play,
  Trash2,
} from 'lucide-react';
import { getLecturesForBatch } from '../lib/studyHelpers';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function WatchLecturePage() {
  const { batchId, lectureId } = useParams<{ batchId: string; lectureId: string }>();
  const navigate = useNavigate();

  const batches = useMarketplaceStore((s) => s.batches);
  const completedLectureIds = useMarketplaceStore((s) => s.completedLectureIds);
  const bookmarkedLectureIds = useMarketplaceStore((s) => s.bookmarkedLectureIds);
  const lectureNotes = useMarketplaceStore((s) => s.lectureNotes);
  const toggleLectureComplete = useMarketplaceStore((s) => s.toggleLectureComplete);
  const toggleLectureBookmark = useMarketplaceStore((s) => s.toggleLectureBookmark);
  const addLectureNote = useMarketplaceStore((s) => s.addLectureNote);
  const deleteLectureNote = useMarketplaceStore((s) => s.deleteLectureNote);
  const addDoubt = useMarketplaceStore((s) => s.addDoubt);

  const batch = useMemo(
    () => batches.find((b) => b.id === batchId || b.slug === batchId),
    [batches, batchId]
  );

  const lectures = useMemo(() => (batch ? getLecturesForBatch(batch) : []), [batch]);
  const currentIndex = lectures.findIndex((l) => l.id === lectureId);
  const lecture = lectures[currentIndex] ?? lectures[0];

  const [playing, setPlaying] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(860);
  const [speed, setSpeed] = useState<number>(1);
  const [quality, setQuality] = useState<'1080p' | '720p' | '480p'>('720p');
  const [audioOnly, setAudioOnly] = useState(false);
  const [sideTab, setSideTab] = useState<'notes' | 'doubt'>('notes');
  const [noteInput, setNoteInput] = useState('');
  const [doubtInput, setDoubtInput] = useState('');
  const [doubtSubmitted, setDoubtSubmitted] = useState(false);

  const totalSec = (lecture?.durationMinutes ?? 70) * 60;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => (prev + speed < totalSec ? Math.round(prev + speed) : totalSec));
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, speed, totalSec]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setControlsVisible(false), 2500);
    return () => window.clearTimeout(timer);
  }, [playing, elapsedSec]);

  if (!batch || !lecture) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="type-heading-lg text-[#000000]">Lecture not found</h1>
        <Link to="/study" className="button-primary px-6 py-3 inline-flex items-center">
          Back to My study
        </Link>
      </div>
    );
  }

  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const isCompleted = completedLectureIds.includes(lecture.id);
  const isBookmarked = bookmarkedLectureIds.includes(lecture.id);
  const notesForLecture = lectureNotes.filter((n) => n.lectureId === lecture.id);
  const prevLecture = currentIndex > 0 ? lectures[currentIndex - 1] : null;
  const nextLecture =
    currentIndex >= 0 && currentIndex < lectures.length - 1 ? lectures[currentIndex + 1] : null;

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addLectureNote(lecture.id, formatSec(elapsedSec), noteInput);
    setNoteInput('');
  };

  const handleSubmitDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtInput.trim()) return;
    addDoubt({
      batchId: batch.id,
      batchTitle: batch.title,
      subject: lecture.subject,
      question: `[${lecture.title} @ ${formatSec(elapsedSec)}] ${doubtInput}`,
    });
    setDoubtInput('');
    setDoubtSubmitted(true);
    setTimeout(() => setDoubtSubmitted(false), 3000);
  };

  return (
    <div className="bg-[#f0f2f9] py-6 sm:py-10 min-h-[calc(100vh-64px)]">
      <div className="container-page space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/study/${batch.id}`}
            className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to {batch.title}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleLectureBookmark(lecture.id)}
              className={`px-4 py-2 min-h-[44px] rounded-full type-caption font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                isBookmarked
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                  : 'bg-[#ffffff] text-[#000000] border-[#cccccc]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleLectureComplete(lecture.id)}
              className={`px-4 py-2 min-h-[44px] rounded-full type-caption font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                isCompleted
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                  : 'bg-[#ffffff] text-[#000000] border-[#cccccc]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isCompleted ? 'Completed' : 'Mark complete'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: PLAYER + LECTURE INFO */}
          <div className="lg:col-span-8 space-y-5">
            <div
              className="rounded-[16px] overflow-hidden bg-[#000000] text-[#ffffff]"
              onMouseMove={() => setControlsVisible(true)}
              onFocusCapture={() => setControlsVisible(true)}
            >
              <div className="aspect-[16/9] p-6 flex flex-col justify-between">
                <div
                  className={`flex items-center justify-between gap-2 transition-opacity duration-[250ms] ${
                    controlsVisible || !playing ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span className="px-3 py-1 rounded-[6px] border border-[#60cdff] text-[#60cdff] type-ui-small">
                    {lecture.subject} • {quality} • {speed}x
                  </span>
                  <button
                    type="button"
                    onClick={() => setAudioOnly((v) => !v)}
                    className={`px-3.5 py-1.5 rounded-full type-caption font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                      audioOnly
                        ? 'bg-[#ffffff] text-[#000000] border-[#ffffff]'
                        : 'bg-[#000000] text-[#60cdff] border-[#60cdff]'
                    }`}
                  >
                    <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{audioOnly ? 'Audio-only active' : 'Audio-only mode'}</span>
                  </button>
                </div>

                <div className="text-center space-y-4 max-w-lg mx-auto">
                  {audioOnly ? (
                    <div className="space-y-2">
                      <p className="type-caption text-[#60cdff]">Low-bandwidth audio mode</p>
                      <div className="flex items-center justify-center gap-1.5 h-10" aria-hidden="true">
                        {[18, 32, 24, 38, 22, 34, 28, 16, 30, 20].map((h, i) => (
                          <span
                            key={i}
                            className="w-1.5 rounded-full bg-[#60cdff]"
                            style={{ height: `${playing ? h : 10}px` }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pause lecture' : 'Play lecture'}
                    className="w-16 h-16 rounded-full bg-[#ffffff] text-[#000000] inline-flex items-center justify-center cursor-pointer"
                  >
                    {playing ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
                  </button>
                  <p className="type-body-md text-[#ffffff]">{lecture.title}</p>
                </div>

                {/* Controls Bar */}
                <div
                  className={`space-y-3 transition-opacity duration-[250ms] ${
                    controlsVisible || !playing ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <input
                    type="range"
                    min={0}
                    max={totalSec}
                    value={elapsedSec}
                    onChange={(e) => setElapsedSec(Number(e.target.value))}
                    aria-label="Seek lecture timeline"
                    className="w-full accent-[#60cdff] cursor-pointer"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="type-caption text-[#60cdff]">
                      {formatSec(elapsedSec)} / {formatSec(totalSec)}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {[0.5, 1, 1.25, 1.5, 2].map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setSpeed(sp)}
                          className={`px-2.5 py-1 rounded-full type-caption font-bold cursor-pointer border ${
                            speed === sp
                              ? 'bg-[#ffffff] text-[#000000] border-[#ffffff]'
                              : 'bg-[#000000] text-[#ffffff] border-[#60cdff]'
                          }`}
                        >
                          {sp}x
                        </button>
                      ))}

                      <select
                        value={quality}
                        onChange={(e) => setQuality(e.target.value as '1080p' | '720p' | '480p')}
                        aria-label="Video quality"
                        className="bg-[#000000] text-[#ffffff] border border-[#60cdff] rounded-full px-3 py-1 type-caption"
                      >
                        <option value="1080p">1080p</option>
                        <option value="720p">720p</option>
                        <option value="480p">480p</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Lecture Summary & Next/Prev */}
            <div className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-4">
              <div>
                <p className="type-caption text-[#545d68]">
                  {lecture.chapterTitle} • {lecture.educator}
                </p>
                <h1 className="type-heading-md text-[#000000] mt-1">{lecture.title}</h1>
              </div>

              <ul className="space-y-1.5 type-body-md text-[#545d68]">
                {lecture.summaryPoints.map((pt) => (
                  <li key={pt}>• {pt}</li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#cccccc] flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={!prevLecture}
                  onClick={() =>
                    prevLecture && navigate(`/study/${batch.id}/watch/${prevLecture.id}`)
                  }
                  className="button-outlined px-4 py-2.5 inline-flex items-center gap-2 disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  disabled={!nextLecture}
                  onClick={() =>
                    nextLecture && navigate(`/study/${batch.id}/watch/${nextLecture.id}`)
                  }
                  className="button-primary px-5 py-2.5 inline-flex items-center gap-2 disabled:opacity-40"
                >
                  <span>Next lecture</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: TIMESTAMPED NOTES & ASK DOUBT PANEL */}
          <aside className="lg:col-span-4 bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-5 space-y-4">
            <div className="segmented-control w-full grid grid-cols-2">
              <button
                type="button"
                onClick={() => setSideTab('notes')}
                data-active={sideTab === 'notes'}
                className="segmented-option inline-flex items-center justify-center gap-1.5"
              >
                <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Notes ({notesForLecture.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setSideTab('doubt')}
                data-active={sideTab === 'doubt'}
                className="segmented-option inline-flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ask doubt</span>
              </button>
            </div>

            {sideTab === 'notes' ? (
              <div className="space-y-4">
                <form onSubmit={handleSaveNote} className="space-y-2.5">
                  <label htmlFor="lec-note-box" className="block type-caption text-[#545d68]">
                    Add timestamped note at <span className="text-[#000000] font-bold">{formatSec(elapsedSec)}</span>
                  </label>
                  <textarea
                    id="lec-note-box"
                    rows={3}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Write a concise revision note..."
                    className="input-plain w-full p-3 type-ui-md min-h-[88px]"
                  />
                  <button type="submit" className="button-capsule w-full py-2.5 type-ui-md">
                    Save note at {formatSec(elapsedSec)}
                  </button>
                </form>

                <div className="space-y-2.5 max-h-[340px] overflow-y-auto">
                  {notesForLecture.length === 0 ? (
                    <p className="type-caption text-[#545d68]">No notes saved for this lecture yet.</p>
                  ) : (
                    notesForLecture.map((n) => (
                      <div key={n.id} className="p-3 rounded-[10px] bg-[#f0f2f9] border border-[#cccccc] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded-[6px] bg-[#ffffff] border border-[#cccccc] type-ui-small text-[#000000]">
                            {n.timestamp}
                          </span>
                          <button
                            type="button"
                            aria-label="Delete note"
                            onClick={() => deleteLectureNote(n.id)}
                            className="p-1 text-[#545d68] hover:text-[#000000] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="type-ui-md text-[#000000]">{n.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitDoubt} className="space-y-3">
                <p className="type-caption text-[#545d68]">
                  Questions go directly to {lecture.educator}&apos;s team with a 24h response SLA.
                </p>
                <textarea
                  rows={4}
                  value={doubtInput}
                  onChange={(e) => setDoubtInput(e.target.value)}
                  placeholder="Describe your concept or PYQ doubt..."
                  aria-label="Doubt description"
                  className="input-plain w-full p-3 type-ui-md min-h-[100px]"
                />
                <button type="submit" className="button-capsule w-full py-2.5 type-ui-md">
                  Post doubt
                </button>
                {doubtSubmitted && (
                  <p className="p-2.5 rounded-[8px] bg-[#60cdff] text-[#000000] type-caption font-bold">
                    Doubt submitted. Track faculty reply in Study &gt; Doubts.
                  </p>
                )}
                <Link to="/study/doubts" className="block text-center type-caption font-bold underline text-[#000000]">
                  View all my doubts
                </Link>
              </form>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
