import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2 } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { trackEvent } from '../lib/analytics';
import { useToast } from '../lib/toastContext';

const QUESTIONS = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  q: `Sample UPSC Scholarship Question ${i + 1}: Which statement best reflects constitutional governance?`,
  options: ['Option A — Separation of powers', 'Option B — Judicial review', 'Option C — Federal balance', 'Option D — All of the above'],
  answer: 3,
}));

export function ScholarshipPage() {
  const { pushToast } = useToast();
  const [step, setStep] = useState<'register' | 'test' | 'result'>('register');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const score = QUESTIONS.reduce((acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc), 0);
  const couponCode = score >= 15 ? 'SCHOLAR50' : score >= 10 ? 'SCHOLAR30' : 'YUKTI10';
  const discountPct = score >= 15 ? 50 : score >= 10 ? 30 : 10;

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, '').length < 10) {
      pushToast({ title: 'Enter your name and 10-digit mobile number' });
      return;
    }
    trackEvent('scholarship_started', { name });
    setStep('test');
  };

  return (
    <div className="bg-[#ffffff]">
      <SEOHead title="Yukti IAS Scholarship Test" description="Take the 20-question scholarship test and unlock up to 50% off on batches." />

      <section className="surface-royal border-b border-[#000000] py-14">
        <div className="container-page space-y-3">
          <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small">
            Merit scholarship
          </span>
          <h1 className="type-heading-xl text-[#ffffff]">Yukti National Scholarship Test</h1>
          <p className="type-body-lg text-[#60cdff] max-w-[660px]">
            20 questions • Instant score • Unlock up to 50% fee waiver coupon for any batch. Demo test.
          </p>
        </div>
      </section>

      <section className="container-page py-14 max-w-[820px]">
        {step === 'register' && (
          <form onSubmit={handleStart} className="rounded-[16px] border border-[#000000] bg-[#f0f2f9] p-6 sm:p-8 space-y-5">
            <h2 className="type-heading-md text-[#000000]">Register to start</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="floating-field">
                <input
                  id="sch-name"
                  type="text"
                  placeholder=" "
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <label htmlFor="sch-name">Full name</label>
              </div>
              <div className="floating-field">
                <input
                  id="sch-phone"
                  type="tel"
                  placeholder=" "
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <label htmlFor="sch-phone">Mobile (+91)</label>
              </div>
            </div>
            <button type="submit" className="btn-primary">
              Start 20-question test →
            </button>
          </form>
        )}

        {step === 'test' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="type-heading-md text-[#000000]">Scholarship Test (20 Questions)</h2>
              <span className="type-ui-small text-[#545d68]">
                Answered {Object.keys(answers).length}/20
              </span>
            </div>
            <div className="space-y-4">
              {QUESTIONS.map((item, idx) => (
                <div key={item.id} className="rounded-[16px] border border-[#cccccc] p-5 space-y-3">
                  <p className="type-body-strong text-[#000000]">{item.q}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {item.options.map((opt, oIdx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                        className={`p-3 rounded-[8px] text-left type-ui-md border cursor-pointer ${
                          answers[idx] === oIdx
                            ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                            : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setStep('result')} className="btn-primary">
              Submit &amp; view scholarship
            </button>
          </div>
        )}

        {step === 'result' && (
          <div className="rounded-[16px] border border-[#000000] bg-[#60cdff] p-8 space-y-5 text-center">
            <Award className="w-12 h-12 text-[#000000] mx-auto" aria-hidden="true" />
            <h2 className="type-heading-lg text-[#000000]">
              You scored {score} / 20
            </h2>
            <p className="type-body-lg text-[#000000]">
              You unlocked <strong>{discountPct}% off</strong> on any Yukti IAS batch.
            </p>
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-[12px] bg-[#ffffff] border border-[#000000]">
              <CheckCircle2 className="w-5 h-5 text-[#000000]" aria-hidden="true" />
              <span className="type-heading-md text-[#000000]">{couponCode}</span>
            </div>
            <div className="pt-2">
              <Link to="/batches" className="btn-primary">
                Apply at checkout →
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
