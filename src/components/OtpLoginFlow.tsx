import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { isGoogleAuthConfigured, signInWithGooglePopup } from '../lib/googleAuth';
import { isSupabaseConfigured } from '../lib/supabase';
import { signInWithSupabaseGoogle } from '../lib/supabaseSync';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import type { DemoRole } from '../types';

interface OtpLoginFlowProps {
  onSuccess: (role: DemoRole) => void;
  compact?: boolean;
  redirectPath?: string | null;
  onStepChange?: (step: 'phone' | 'otp' | 'onboarding') => void;
}

const DEMO_OTP = '123456';

export function OtpLoginFlow({
  onSuccess,
  compact = false,
  redirectPath = null,
  onStepChange,
}: OtpLoginFlowProps) {
  const user = useMarketplaceStore((s) => s.user);
  const authError = useMarketplaceStore((s) => s.authError);
  const signInWithPhone = useMarketplaceStore((s) => s.signInWithPhone);
  const signInWithGoogle = useMarketplaceStore((s) => s.signInWithGoogle);
  const completeOnboarding = useMarketplaceStore((s) => s.completeOnboarding);
  const closeLoginModal = useMarketplaceStore((s) => s.closeLoginModal);
  const setAuthError = useMarketplaceStore((s) => s.setAuthError);

  const [step, setStepState] = useState<'phone' | 'otp' | 'onboarding'>('phone');
  const setStep = (next: 'phone' | 'otp' | 'onboarding') => {
    setStepState(next);
    onStepChange?.(next);
  };
  const [phone, setPhone] = useState('9876543210');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [error, setError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<DemoRole>('student');
  const [showRolePicker, setShowRolePicker] = useState(false);

  const [isNewUserSim, setIsNewUserSim] = useState(false);
  const [fullName, setFullName] = useState('');
  const [attemptYear, setAttemptYear] = useState<'2026' | '2027' | '2028'>('2027');
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Hindi+English'>('Hindi+English');

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step === 'phone') {
      phoneInputRef.current?.focus();
    } else if (step === 'otp') {
      otpRefs.current[0]?.focus();
    }
  }, [step]);

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, secondsLeft]);

  const cleanPhone = phone.replace(/\D/g, '').slice(0, 10);

  const handleGetOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (cleanPhone.length !== 10) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setError(null);
    setOtpDigits(['', '', '', '', '', '']);
    setSecondsLeft(30);
    setStep('otp');
  };

  const verifyOtpCode = (code: string) => {
    if (code.length !== 6) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    if (code !== DEMO_OTP) {
      setError(`Incorrect OTP. For this demo prototype, enter ${DEMO_OTP}.`);
      return;
    }
    setError(null);
    setAuthError(null);
    signInWithPhone({
      phone: cleanPhone,
      role: selectedRole,
      name:
        selectedRole === 'educator'
          ? 'Arjun Deshmukh (Educator)'
          : selectedRole === 'admin'
            ? 'Marketplace Admin (Demo)'
            : 'Aarav Sharma (Demo)',
    });

    if (isNewUserSim && selectedRole === 'student') {
      setStep('onboarding');
    } else {
      onSuccess(selectedRole);
    }
  };

  const handleOtpChange = (index: number, raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    if (!digitsOnly) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (digitsOnly.length > 1) {
      const pasted = digitsOnly.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      pasted.forEach((d, idx) => {
        next[idx] = d;
      });
      setOtpDigits(next);
      setError(null);
      if (pasted.length === 6) {
        verifyOtpCode(next.join(''));
      } else {
        otpRefs.current[Math.min(5, pasted.length)]?.focus();
      }
      return;
    }

    const next = [...otpDigits];
    next[index] = digitsOnly;
    setOtpDigits(next);
    setError(null);

    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    const joined = next.join('');
    if (joined.length === 6 && !next.includes('')) {
      verifyOtpCode(joined);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading) return;
    setError(null);
    setAuthError(null);
    setGoogleLoading(true);
    try {
      if (isSupabaseConfigured()) {
        const target =
          redirectPath ||
          (selectedRole === 'educator'
            ? '/educator'
            : selectedRole === 'admin'
              ? '/admin'
              : isNewUserSim
                ? '/study/onboarding'
                : '/study');
        closeLoginModal();
        await signInWithSupabaseGoogle(target);
        return;
      }

      const profile = await signInWithGooglePopup();
      signInWithGoogle({
        sub: profile.sub,
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.picture,
        role: selectedRole,
      });
      setGoogleLoading(false);
      if (isNewUserSim && selectedRole === 'student') {
        setFullName(profile.name);
        setStep('onboarding');
      } else {
        onSuccess(selectedRole);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to sign in with Google. Please try again.';
      setError(msg);
      setAuthError(msg);
      setGoogleLoading(false);
    }
  };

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
      {step === 'phone' && (
        <form onSubmit={handleGetOtp} noValidate className="space-y-5">
          <div>
            <h2 className={`${compact ? 'type-heading-md' : 'type-heading-lg'} text-[#000000]`}>
              Welcome to Yukti IAS
            </h2>
            <p className="type-ui-md text-[#545d68] mt-2">
              Sign in with Google or a 6-digit mobile OTP. No password needed.
            </p>
          </div>

          {showRolePicker && (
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

          <div className="floating-field">
            <span className="floating-label">Mobile number (+91)</span>
            <div className="flex items-center border border-[#929496] rounded-[4px] bg-[#ffffff] pt-[26px] pb-[10px] px-[11px] focus-within:ring-2 focus-within:ring-[#000000]">
              <span className="type-body-strong text-[#000000] pr-2.5 border-r border-[#cccccc] select-none">
                +91
              </span>
              <input
                ref={phoneInputRef}
                id="otp-mobile-input"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                aria-label="Mobile number"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                  setError(null);
                }}
                placeholder="9876543210"
                className="w-full bg-transparent pl-2.5 type-body-md text-[#000000] placeholder:text-[#696969] focus:outline-none"
              />
            </div>
          </div>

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
            <button type="submit" className="button-primary w-full">
              Get OTP
            </button>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading}
              className="button-outlined w-full inline-flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.02 14.03A7.18 7.18 0 0 1 4.64 12c0-.7.13-1.39.38-2.03V6.83H1.01A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.01 5.17l4.01-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.98-5.22Z"
                  />
                </svg>
              )}
              <span>{googleLoading ? 'Connecting to Google…' : 'Continue with Google'}</span>
            </button>
            {!isSupabaseConfigured() && !isGoogleAuthConfigured() && (
              <p className="type-caption text-[#545d68] text-center">
                Set <code className="font-mono text-[#000000]">VITE_GOOGLE_CLIENT_ID</code> in{' '}
                <code className="font-mono text-[#000000]">.env</code> to enable Google OAuth.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#cccccc]">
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
              {showRolePicker ? 'Hide Educator / Admin login' : 'Educator / Admin login'}
            </button>
          </div>
        </form>
      )}

      {step === 'otp' && (
        <div className="space-y-5">
          <div>
            <h2 className={`${compact ? 'type-heading-md' : 'type-heading-lg'} text-[#000000]`}>
              Enter 6-digit OTP
            </h2>
            <p className="type-ui-md text-[#545d68] mt-2">
              Sent to <span className="text-[#000000] font-bold">+91 {cleanPhone}</span>.{' '}
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setError(null);
                }}
                className="text-[#000000] underline font-bold cursor-pointer"
              >
                Change number
              </button>
            </p>
          </div>

          <div>
            <div className="grid grid-cols-6 gap-2 sm:gap-3" role="group" aria-label="6-digit OTP input">
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    otpRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  maxLength={6}
                  aria-label={`OTP digit ${index + 1}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="h-12 sm:h-14 w-full text-center bg-[#ffffff] border border-[#929496] rounded-[4px] type-heading-md text-[#000000] focus:ring-2 focus:ring-[#000000] focus:outline-none"
                />
              ))}
            </div>
            <div className="flex items-center justify-between mt-3">
              <p className="type-caption text-[#545d68]">
                Demo OTP: <span className="font-bold text-[#000000]">{DEMO_OTP}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setOtpDigits(DEMO_OTP.split(''));
                  verifyOtpCode(DEMO_OTP);
                }}
                className="type-caption text-[#000000] underline font-bold cursor-pointer"
              >
                Autofill {DEMO_OTP}
              </button>
            </div>
          </div>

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
            <button
              type="button"
              onClick={() => verifyOtpCode(otpDigits.join(''))}
              className="button-primary w-full"
            >
              Verify &amp; continue
            </button>

            <div className="flex items-center justify-between pt-1">
              {secondsLeft > 0 ? (
                <span className="type-ui-md text-[#545d68]">Resend in {secondsLeft}s</span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSecondsLeft(30);
                    setError(null);
                  }}
                  className="type-ui-md text-[#000000] font-bold underline cursor-pointer"
                >
                  Resend OTP
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 type-caption text-[#545d68]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#000000]" aria-hidden="true" />
                Verified session
              </span>
            </div>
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
                  : 'Mobile verified'}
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
