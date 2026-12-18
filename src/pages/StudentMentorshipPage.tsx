import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Send, Video } from 'lucide-react';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function StudentMentorshipPage() {
  const bookedSessions = useMarketplaceStore((s) => s.bookedSessions);
  const saveMentorSessionNote = useMarketplaceStore((s) => s.saveMentorSessionNote);
  const submitMentorFeedback = useMarketplaceStore((s) => s.submitMentorFeedback);

  const [activeId, setActiveId] = useState(bookedSessions[0]?.id ?? '');
  const session = bookedSessions.find((s) => s.id === activeId) ?? bookedSessions[0];

  const [notes, setNotes] = useState(session?.sharedNotes ?? '');
  const [rating, setRating] = useState(session?.feedbackRating ?? 5);
  const [feedback, setFeedback] = useState(session?.feedbackComment ?? '');
  const [chatMsg, setChatMsg] = useState('');
  const [chatLog, setChatLog] = useState([
    { sender: 'Mentor', text: 'Upload your 2 Ethics case studies before Saturday 5 PM.' },
  ]);
  const [savedBanner, setSavedBanner] = useState(false);

  if (!session) {
    return (
      <div className="container-page py-16 text-center space-y-4">
        <h1 className="type-heading-lg text-[#000000]">No mentorship sessions yet</h1>
        <Link to="/mentorship" className="button-primary inline-flex items-center">
          Browse mentors
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#ffffff] py-8 sm:py-12 min-h-[calc(100vh-72px)]">
      <div className="container-page space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#cccccc] pb-6">
          <div>
            <Link to="/study" className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] mb-2">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Study Home</span>
            </Link>
            <h1 className="type-heading-lg text-[#000000]">1-on-1 Mentorship Session Room</h1>
          </div>
          <Link to="/mentorship" className="button-outlined !py-2 !px-5">
            Book new mentor
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="type-body-strong text-[#000000]">My booked sessions</h2>
            {bookedSessions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setActiveId(s.id);
                  setNotes(s.sharedNotes ?? '');
                }}
                className={`w-full p-4 rounded-[12px] border text-left cursor-pointer ${
                  s.id === session.id
                    ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                    : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                }`}
              >
                <p className="type-body-strong">{s.mentorName}</p>
                <p className={`type-caption ${s.id === session.id ? 'text-[#60cdff]' : 'text-[#545d68]'}`}>
                  {s.programType} • {s.tier}
                </p>
                <p className="type-caption mt-1">{s.slotLabel}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 space-y-6">
            {/* Mock Video Call Banner */}
            <div className="rounded-[16px] bg-[#000000] text-[#ffffff] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="px-2.5 py-0.5 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small">
                  Confirmed Slot
                </span>
                <h2 className="type-heading-md text-[#ffffff] pt-1">{session.mentorName}</h2>
                <p className="type-ui-md text-[#cccccc]">
                  {session.slotLabel} • {session.programType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSavedBanner(true)}
                className="button-capsule-white inline-flex items-center gap-2 shrink-0"
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                <span>Join call room</span>
              </button>
            </div>

            {savedBanner && (
              <div className="p-3 rounded-[8px] bg-[#f0f2f9] border border-[#000000] type-ui-md text-[#000000] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Demo session room connected / notes updated.</span>
              </div>
            )}

            {/* Shared Notes */}
            <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-3">
              <h3 className="type-body-strong text-[#000000]">Shared mentorship notes &amp; goals</h3>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write weekly targets or questions for your next call..."
                className="input-plain w-full p-3"
              />
              <button
                type="button"
                onClick={() => {
                  saveMentorSessionNote(session.id, notes);
                  setSavedBanner(true);
                }}
                className="button-capsule !py-2.5 !px-5"
              >
                Save shared notes
              </button>
            </div>

            {/* Mentor Chat */}
            <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#f0f2f9] space-y-4">
              <h3 className="type-body-strong text-[#000000]">Direct mentor chat</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {chatLog.map((c, idx) => (
                  <div key={idx} className="p-3 rounded-[8px] bg-[#ffffff] border border-[#cccccc]">
                    <p className="type-caption font-bold text-[#000000]">{c.sender}</p>
                    <p className="type-ui-md text-[#000000]">{c.text}</p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!chatMsg.trim()) return;
                  setChatLog((prev) => [...prev, { sender: 'You', text: chatMsg.trim() }]);
                  setChatMsg('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={chatMsg}
                  onChange={(e) => setChatMsg(e.target.value)}
                  placeholder="Message your mentor..."
                  className="input-plain flex-1 px-3 py-2"
                />
                <button type="submit" aria-label="Send chat" className="button-primary !py-2 !px-4">
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* Feedback Form */}
            <div className="rounded-[16px] border border-[#cccccc] p-6 bg-[#ffffff] space-y-3">
              <h3 className="type-body-strong text-[#000000]">Session feedback</h3>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`px-3 py-1.5 rounded-[4px] border type-ui-small cursor-pointer ${
                      rating >= star
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                        : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                    }`}
                  >
                    {star} ★
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share feedback on your mentor session..."
                className="input-plain w-full px-3 py-2"
              />
              <button
                type="button"
                onClick={() => {
                  submitMentorFeedback(session.id, rating, feedback);
                  setSavedBanner(true);
                }}
                className="button-outlined !py-2 !px-5"
              >
                Submit feedback
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
