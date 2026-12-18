import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

const OPTIONALS = ['Sociology', 'Public Administration', 'PSIR', 'Geography', 'Anthropology', 'History'];

export function StudentOnboardingPage() {
  const navigate = useNavigate();
  const user = useMarketplaceStore((s) => s.user);
  const completeOnboarding = useMarketplaceStore((s) => s.completeOnboarding);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [attemptYear, setAttemptYear] = useState<'2026' | '2027' | '2028'>(user.attemptYear);
  const [name, setName] = useState(user.name.replace(' (Demo)', ''));
  const [optionalSubject, setOptionalSubject] = useState(user.optionalSubject || 'Sociology');
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Hindi+English'>(user.language);
  const [hoursPerDay, setHoursPerDay] = useState(user.hoursPerDay || 6);

  const handleFinish = () => {
    completeOnboarding({
      name: name.trim() || 'Aarav Sharma (Demo)',
      attemptYear,
      optionalSubject,
      language,
      hoursPerDay,
    });
    navigate('/study');
  };

  return (
    <div className="bg-[#f0f2f9] py-12 px-4 min-h-[calc(100vh-72px)]">
      <div className="container-page max-w-[820px] space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between type-ui-small text-[#000000]">
            <span>Step {step} of 3</span>
            <span>{Math.round((step / 3) * 100)}% complete</span>
          </div>
          <div className="h-2 bg-[#ffffff] rounded-full border border-[#cccccc] overflow-hidden">
            <div
              className="h-full bg-[#000000] transition-all"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-[#ffffff] rounded-[16px] border border-[#cccccc] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          <div className="md:col-span-7 p-6 sm:p-8 space-y-6">
            {step === 1 && (
              <>
                <div>
                  <h1 className="type-heading-lg text-[#000000]">Goal &amp; attempt year</h1>
                  <p className="type-body-md text-[#545d68] mt-1">
                    Personalize your daily planner and recommended test series.
                  </p>
                </div>

                <div className="floating-field">
                  <label htmlFor="ob-name" className="floating-label">
                    Your full name
                  </label>
                  <input
                    id="ob-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="floating-input"
                  />
                </div>

                <div className="space-y-2">
                  <p className="type-body-strong text-[#000000]">Target UPSC CSE year</p>
                  <div className="flex flex-wrap gap-2">
                    {(['2026', '2027', '2028'] as const).map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setAttemptYear(yr)}
                        className={`chip-link px-5 py-2.5 border ${
                          attemptYear === yr
                            ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                            : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                        }`}
                      >
                        UPSC {yr}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <h1 className="type-heading-lg text-[#000000]">Choose your Optional</h1>
                  <p className="type-body-md text-[#545d68] mt-1">
                    Helps match optional batches and 1-on-1 optional mentors.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {OPTIONALS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setOptionalSubject(opt)}
                      className={`p-3 rounded-[4px] border text-left type-ui-md cursor-pointer ${
                        optionalSubject === opt
                          ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                          : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <h1 className="type-heading-lg text-[#000000]">Medium &amp; study hours</h1>
                  <p className="type-body-md text-[#545d68] mt-1">
                    Configure your default medium and daily study capacity.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="type-body-strong text-[#000000]">Preferred medium</p>
                  <div className="flex flex-wrap gap-2">
                    {(['English', 'Hindi', 'Hindi+English'] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguage(lang)}
                        className={`chip-link px-4 py-2 border ${
                          language === lang
                            ? 'bg-[#000000] text-[#ffffff] border-[#000000] font-bold'
                            : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <label htmlFor="ob-hours" className="type-body-strong text-[#000000]">
                      Daily study hours
                    </label>
                    <span className="type-body-strong text-[#000000]">{hoursPerDay} hrs/day</span>
                  </div>
                  <input
                    id="ob-hours"
                    type="range"
                    min={2}
                    max={12}
                    value={hoursPerDay}
                    onChange={(e) => setHoursPerDay(Number(e.target.value))}
                    className="w-full accent-[#000000]"
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-[#cccccc]">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                  className="button-outlined !py-2 !px-5 inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/study')}
                  className="type-ui-md text-[#545d68] underline cursor-pointer"
                >
                  Skip for now
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                  className="button-primary !py-2 !px-6 inline-flex items-center gap-1.5"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="button-primary !py-2 !px-6 inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Save &amp; start</span>
                </button>
              )}
            </div>
          </div>

          <div className="hidden md:flex md:col-span-5 bg-[#60cdff] p-6 flex-col justify-between border-l border-[#cccccc]">
            <div className="aspect-[4/3] rounded-[12px] overflow-hidden bg-[#ffffff] border border-[#000000]">
              <img
                src={
                  step === 1
                    ? '/images/batches/yukti-prarambh-foundation-2027-400.webp'
                    : step === 2
                      ? '/images/batches/yukti-sociology-optional-400.webp'
                      : '/images/login-illustration.webp'
                }
                alt="Onboarding step illustration"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="type-ui-md font-bold text-[#000000] pt-4">
              {step === 1
                ? 'A realistic attempt timeline keeps daily targets sustainable.'
                : step === 2
                  ? 'Optional scores often decide final rank margins in UPSC Mains.'
                  : 'We tune your daily lecture + DPP load to your exact study hours.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
