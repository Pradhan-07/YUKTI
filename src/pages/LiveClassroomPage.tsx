import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Hand, Radio, Send } from 'lucide-react';
import { triggerMockAssetDownload } from '../lib/studyHelpers';

export function LiveClassroomPage() {
  const { lectureId } = useParams<{ lectureId: string }>();
  const [phase, setPhase] = useState<'lobby' | 'live' | 'summary'>('live');
  const [handRaised, setHandRaised] = useState(false);
  const [pollVote, setPollVote] = useState<number | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { id: '1', author: 'Arjun Deshmukh (Educator)', text: 'Welcome everyone! Today we map Article 13 & Judicial Review.' },
    { id: '2', author: 'Nandini V.', text: 'Sir, please explain Golaknath vs Kesavananda timeline once.' },
  ]);

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), author: 'You (Aspirant)', text: chatInput.trim() },
    ]);
    setChatInput('');
  };

  return (
    <div className="bg-[#f0f2f9] py-6 px-4 min-h-[calc(100vh-72px)]">
      <div className="container-page space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/study" className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000]">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Exit live classroom</span>
          </Link>

          <div className="inline-flex p-1 bg-[#ffffff] rounded-full border border-[#cccccc]">
            {([
              { id: 'lobby', label: 'Pre-class lobby' },
              { id: 'live', label: 'Live stream' },
              { id: 'summary', label: 'Post-class summary' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPhase(t.id)}
                className={`px-3.5 py-1.5 rounded-full type-caption font-bold cursor-pointer ${
                  phase === t.id ? 'bg-[#000000] text-[#ffffff]' : 'text-[#000000]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* STREAM AREA */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-[16px] bg-[#000000] text-[#ffffff] p-6 aspect-[16/9] flex flex-col justify-between border border-[#000000]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
                  <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                  {phase === 'lobby' ? 'Starts in 04:12' : phase === 'live' ? 'LIVE • 418 watching' : 'Session ended'}
                </span>
                <span className="type-caption text-[#cccccc]">
                  Recording available in Study Area within 2h
                </span>
              </div>

              <div className="text-center space-y-3 max-w-lg mx-auto">
                <h1 className="type-heading-md text-[#ffffff]">
                  {phase === 'lobby'
                    ? 'Preparing stream & whiteboard slides...'
                    : phase === 'live'
                      ? `Live Lecture: Constitutional Framework (${lectureId})`
                      : 'Class completed — Download annotated board PDF'}
                </h1>
                <p className="type-ui-md text-[#cccccc]">
                  Interactive mock classroom stream with live chat, quick polls, and hand raise.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#545d68]">
                <button
                  type="button"
                  onClick={() => setHandRaised((v) => !v)}
                  className={`px-4 py-2 rounded-full type-ui-small inline-flex items-center gap-1.5 cursor-pointer ${
                    handRaised ? 'bg-[#60cdff] text-[#000000]' : 'bg-[#ffffff] text-[#000000]'
                  }`}
                >
                  <Hand className="w-4 h-4" aria-hidden="true" />
                  <span>{handRaised ? 'Hand raised (queued)' : 'Raise hand'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerMockAssetDownload(
                      'live-board-notes.txt',
                      'Live Class Board Summary\nArticle 13, Judicial Review, and Basic Structure milestones.'
                    )
                  }
                  className="button-capsule-white !py-2 !px-4 text-[13px]"
                >
                  Download slide deck
                </button>
              </div>
            </div>

            {/* LIVE POLL */}
            <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-5 space-y-3">
              <p className="type-ui-small uppercase text-[#545d68]">Live Faculty Poll</p>
              <p className="type-body-strong text-[#000000]">
                Which Constitutional Amendment inserted &ldquo;Secular&rdquo; and &ldquo;Socialist&rdquo; into the Preamble?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['24th Amendment', '42nd Amendment', '44th Amendment', '73rd Amendment'].map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPollVote(idx)}
                    className={`p-3 rounded-[4px] border type-ui-md cursor-pointer ${
                      pollVote === idx
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                        : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {pollVote !== null && (
                <p className="type-caption text-[#000000] font-bold">
                  Vote recorded — 84% of live learners selected 42nd Amendment (1976).
                </p>
              )}
            </div>
          </div>

          {/* LIVE CHAT */}
          <aside className="lg:col-span-4 rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-5 flex flex-col h-[500px]">
            <h2 className="type-body-strong text-[#000000] pb-3 border-b border-[#cccccc]">
              Live class chat
            </h2>
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {messages.map((m) => (
                <div key={m.id} className="p-3 rounded-[8px] bg-[#f0f2f9] space-y-0.5">
                  <p className="type-caption font-bold text-[#000000]">{m.author}</p>
                  <p className="type-ui-md text-[#000000]">{m.text}</p>
                </div>
              ))}
            </div>
            <form onSubmit={sendChat} className="pt-3 border-t border-[#cccccc] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a question..."
                className="input-plain flex-1 px-3 py-2"
              />
              <button type="submit" aria-label="Send message" className="button-primary !py-2 !px-4">
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
