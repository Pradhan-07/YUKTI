import { useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { isGoogleAuthConfigured } from '../lib/googleAuth';
import { isSupabaseConfigured } from '../lib/supabase';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import type { DemoRole } from '../types';
import { GoogleSignInButton } from './GoogleSignInButton';

interface OtpLoginFlowProps {
  onSuccess: (role: DemoRole) => void;
  compact?: boolean;
  redirectPath?: string | null;
  onStepChange?: (step: 'google' | 'onboarding') => void;
}

export function OtpLoginFlow({
  onSuccess,
  compact = false,
  redirectPath = null,
  onStepChange,
}: OtpLoginFlowProps) {
  const user = useMarketplaceStore((s) => s.user);
  const authError = useMarketplaceStore((s) => s.authError);
  const completeOnboarding = useMarketplaceStore((s) => s.completeOnboarding);

  const [step, setStepState] = useState<'google' | 'onboarding'>('google');
  const setStep = (next: 'google' | 'onboarding') => {
    setStepState(next);
    onStepChange?.(next);
  };
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<DemoRole>('student');
  const [showRolePicker, setShowRolePicker] = useState(false);

  const [isNewUserSim, setIsNewUserSim] = useState(false);
  const [fullName, setFullName] = useState('');
  const [attemptYear, setAttemptYear] = useState<'2026' | '2027' | '2028'>('2027');
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Hindi+English'>('Hindi+English');

  const target =
    redirectPath ||
    (selectedRole === 'educator'
      ? '/educator'
      : selectedRole === 'admin'
        ? '/admin'
        : isNewUserSim
          ? '/study/onboarding'
          : '/study');

  const handleCompleteOnboarding = (skip = false) => {
    completeOnboarding({
      name: skip ? 'Aspirant (Demo)' : fullName || 'Aspirant (Demo)',
      attemptYear,
      language,
    });
    onSuccess(selectedRole);
  };

  return (
    <div className="w-full">
      {step === 'google' && (
        <div className="space-y-5">
          <div>
            <h2 className={`${compact ? 'type-heading-md' : 'type-heading-lg'} text-[#000000]`}>
              Welcome to Yukti IAS
            </h2>
            <p className="type-ui-md text-[#545d68] mt-2">
              Sign in with your Google account to access enrolled batches, live classes, and mentorship.
            </p>
          </div>

          {showRolePicker && !isSupabaseConfigured() && (
            <div className="p-3 bg-[#f0f2f9] rounded-[12px] border border-[#cccccc]">
              <p className="type-caption text-[#545d68] mb-2">Sign in role (Demo):</p>
              <div className="flex flex-wrap gap-2">
                {(['student', 'educator', 'admin'] as DemoRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRole(r)}
                    className={`px-3.5 py-1.5 rounded-[4px] type-ui-small capitalize cursor-pointer border ${
                      selectedRole === r
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                        : 'bg-[#ffffff] text-[#000000] border-[#929496]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(error || authError) && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-[4px] bg-[#f0f2f9] border border-[#929496] text-[#000000] type-ui-md"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error || authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <GoogleSignInButton
              redirectPath={target}
              selectedRole={selectedRole}
              onError={setError}
              onSuccess={(role, fallbackProfile) => {
                if (isNewUserSim && role === 'student' && fallbackProfile) {
                  setFullName(fallbackProfile.name);
                  setStep('onboarding');
                } else {
                  onSuccess(role);
                }
              }}
            />

            {!isSupabaseConfigured() && !isGoogleAuthConfigured() && (
              <p className="type-caption text-[#545d68]">
                Set <code className="font-mono text-[#000000]">VITE_GOOGLE_CLIENT_ID</code> in{' '}
                <code className="font-mono text-[#000000]">.env</code> to enable Google Sign-In.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#cccccc]">
            <span className="inline-flex items-center gap-1.5 type-caption text-[#545d68]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#000000]" aria-hidden="true" />
              <span>Secured by Google OAuth &amp; Supabase Auth</span>
            </span>

            {!isSupabaseConfigured() && (
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 type-caption text-[#545d68] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNewUserSim}
                    onChange={(e) => setIsNewUserSim(e.target.checked)}
                    className="accent-[#000000] w-4 h-4"
                  />
                  <span>Preview first-time setup</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowRolePicker((v) => !v)}
                  className="type-caption text-[#000000] underline font-bold cursor-pointer"
                >
                  {showRolePicker ? 'Hide role' : 'Educator / Admin'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 'onboarding' && (
        <div className="space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 type-ui-small text-[#000000] bg-[#f0f2f9] px-3 py-1 rounded-[6px] mb-3">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {user.authProvider === 'google' && user.email
                  ? `Google verified (${user.email})`
                  : 'Google verified'}
              </span>
            </div>
            <h2 className="type-heading-md text-[#000000]">Quick study profile</h2>
            <p className="type-ui-md text-[#545d68] mt-1">
              Optional — helps personalize batch recommendations.
            </p>
          </div>

          <div className="floating-field">
            <label htmlFor="onboard-name" className="floating-label">
              Your name
            </label>
            <input
              id="onboard-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ananya Verma"
              className="floating-input"
            />
          </div>

          <div>
            <p className="type-ui-md font-bold text-[#000000] mb-2">
              Which attempt are you preparing for?
            </p>
            <div className="flex flex-wrap gap-2">
              {(['2026', '2027', '2028'] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setAttemptYear(yr)}
                  className={`chip-link px-4 py-2 border ${
                    attemptYear === yr
                      ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                      : 'bg-[#ffffff] text-[#000000] border-[#929496]'
                  }`}
                >
                  UPSC {yr}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="type-ui-md font-bold text-[#000000] mb-2">Preferred language</p>
            <div className="inline-flex p-1 bg-[#f0f2f9] rounded-full border border-[#cccccc]">
              {(['English', 'Hindi', 'Hindi+English'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-3.5 py-2 rounded-full type-ui-small cursor-pointer ${
                    language === lang ? 'bg-[#000000] text-[#ffffff]' : 'text-[#000000]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleCompleteOnboarding(false)}
              className="button-primary flex-1"
            >
              Start
            </button>
            <button
              type="button"
              onClick={() => handleCompleteOnboarding(true)}
              className="button-outlined px-6"
            >
              Skip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
