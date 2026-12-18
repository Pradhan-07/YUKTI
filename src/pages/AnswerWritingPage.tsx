import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { FileUploader } from '../components/ui/FileUploader';
import { initialExtraData } from '../data';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function AnswerWritingPage() {
  const answerSubmissions = useMarketplaceStore((s) => s.answerSubmissions);
  const submitAnswerWriting = useMarketplaceStore((s) => s.submitAnswerWriting);

  const prompts = initialExtraData.answerPrompts;
  const [selectedPromptId, setSelectedPromptId] = useState(prompts[0].id);
  const [answerText, setAnswerText] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [showModelId, setShowModelId] = useState<string | null>(null);

  const prompt = prompts.find((p) => p.id === selectedPromptId) ?? prompts[0];
  const wordCount = answerText.trim() ? answerText.trim().split(/\s+/).length : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerText.trim() && !attachmentName) return;
    submitAnswerWriting({
      questionTitle: prompt.questionTitle,
      paper: prompt.paper,
      wordLimit: prompt.wordLimit,
      answerText: answerText.trim() || `Uploaded handwritten answer copy: ${attachmentName}`,
      attachmentName: attachmentName || undefined,
      modelAnswer: prompt.modelAnswer,
    });
    setAnswerText('');
    setAttachmentName('');
  };

  return (
    <div className="bg-[#ffffff] py-8 sm:py-12 min-h-[calc(100vh-72px)]">
      <div className="container-page space-y-8">
        <div>
          <Link to="/study" className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] mb-2">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Study Home</span>
          </Link>
          <h1 className="type-heading-lg text-[#000000]">Mains Answer Writing Practice</h1>
          <p className="type-body-md text-[#545d68]">
            Write timed answers or upload scanned handwritten sheets for 48-hour mentor evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-[16px] border border-[#cccccc] bg-[#f0f2f9] p-6 space-y-5"
          >
            <div className="flex flex-wrap gap-2">
              {prompts.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPromptId(p.id)}
                  className={`chip-link px-4 py-2 border ${
                    selectedPromptId === p.id
                      ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                      : 'bg-[#ffffff] text-[#000000] border-[#929496]'
                  }`}
                >
                  Prompt {idx + 1} ({p.wordLimit}w)
                </button>
              ))}
            </div>

            <div className="bg-[#ffffff] rounded-[12px] border border-[#000000] p-4 space-y-1">
              <span className="type-ui-small uppercase text-[#545d68]">{prompt.paper}</span>
              <p className="type-body-strong text-[#000000]">{prompt.questionTitle}</p>
            </div>

            <div className="floating-field">
              <label htmlFor="aw-editor" className="floating-label">
                Write your answer ({wordCount} / {prompt.wordLimit} words)
              </label>
              <textarea
                id="aw-editor"
                rows={7}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Start with a crisp 2-line constitutional/data intro..."
                className="floating-input"
              />
            </div>

            <FileUploader
              label="Or upload scanned answer PDF / image"
              accept="image/*,.pdf"
              onUploaded={(name) => setAttachmentName(name)}
            />

            <button type="submit" className="button-primary w-full">
              Submit for evaluation
            </button>
          </form>

          <div className="lg:col-span-5 space-y-4">
            <h2 className="type-heading-md text-[#000000]">
              Submission history ({answerSubmissions.length})
            </h2>
            {answerSubmissions.map((sub) => (
              <div key={sub.id} className="rounded-[16px] border border-[#cccccc] p-5 bg-[#ffffff] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="type-caption text-[#545d68]">{sub.paper}</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] type-caption font-bold text-[#000000]">
                    {sub.status === 'Evaluated' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {sub.status}
                    {sub.marks !== undefined ? ` • ${sub.marks}/${sub.maxMarks}` : ''}
                  </span>
                </div>

                <p className="type-ui-md font-bold text-[#000000] line-clamp-2">{sub.questionTitle}</p>
                <p className="type-ui-md text-[#545d68]">{sub.answerText}</p>

                {sub.evaluatorComment && (
                  <div className="p-3 rounded-[8px] bg-[#f0f2f9] border border-[#cccccc]">
                    <p className="type-caption font-bold text-[#000000]">Evaluator feedback</p>
                    <p className="type-ui-md text-[#000000] mt-1">{sub.evaluatorComment}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowModelId(showModelId === sub.id ? null : sub.id)}
                  className="type-ui-small underline text-[#000000] cursor-pointer"
                >
                  {showModelId === sub.id ? 'Hide model answer' : 'View model answer'}
                </button>

                {showModelId === sub.id && (
                  <div className="p-3 rounded-[8px] bg-[#ffffff] border border-[#000000] type-ui-md text-[#000000]">
                    {sub.modelAnswer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
