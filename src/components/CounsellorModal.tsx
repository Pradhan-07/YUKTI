import { useEffect, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { CheckCircle2, PhoneCall, X } from 'lucide-react';
import { MOTION_EASINGS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import { useToast } from '../lib/toastContext';

const TIME_WINDOWS = ['Morning (10 AM – 12 PM)', 'Afternoon (2 PM – 5 PM)', 'Evening (6 PM – 8 PM)'];

export function CounsellorModal() {
  const open = useMarketplaceStore((s) => s.counsellorModalOpen);
  const batchTitle = useMarketplaceStore((s) => s.counsellorBatchTitle);
  const closeModal = useMarketplaceStore((s) => s.closeCounsellorModal);

  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeModal]);

  return (
    <AnimatePresence>
      {open && (
        <CounsellorModalContent
          key={batchTitle ?? 'general'}
          batchTitle={batchTitle}
          closeModal={closeModal}
          shouldReduceMotion={Boolean(shouldReduceMotion)}
        />
      )}
    </AnimatePresence>
  );
}

function CounsellorModalContent({
  batchTitle,
  closeModal,
  shouldReduceMotion,
}: {
  batchTitle: string | null;
  closeModal: () => void;
  shouldReduceMotion: boolean;
}) {
  const { pushToast } = useToast();
  const submitRequest = useMarketplaceStore((s) => s.submitCounsellorRequest);
  const user = useMarketplaceStore((s) => s.user);

  const [name, setName] = useState(user.name.replace(' (Demo)', ''));
  const [phone, setPhone] = useState(user.phone || '9876543210');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [preferredTime, setPreferredTime] = useState(TIME_WINDOWS[2]);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const cleanPhone = phone.replace(/\D/g, '').slice(0, 10);

  const handleSendOtp = () => {
    if (cleanPhone.length !== 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setError(null);
    setOtpSent(true);
  };

  const handleVerifyOtp = () => {
    if (otp.trim() !== '123456') {
      setError('Enter demo OTP 123456 to verify your number.');
      return;
    }
    setError(null);
    setOtpVerified(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!otpVerified) {
      setError('Verify your +91 mobile number with OTP (123456) first.');
      return;
    }
    submitRequest({
      name: name.trim(),
      phone: `+91 ${cleanPhone}`,
      preferredTime,
      batchTitle: batchTitle ?? undefined,
    });
    setSubmitted(true);
    pushToast({ title: 'Callback requested', description: preferredTime });
  };

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Talk to a counsellor"
      onClick={closeModal}
    >
      <m.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2, ease: MOTION_EASINGS.out }}
        className="w-full max-w-[460px] bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 relative shadow-mockup"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close counsellor modal"
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-[#f0f2f9] hover:bg-[#000000] text-[#000000] hover:text-[#ffffff] inline-flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="py-4 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#60cdff] text-[#000000] inline-flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="type-heading-md text-[#000000]">Callback scheduled</h2>
            <p className="type-body-md text-[#545d68]">
              An academic counsellor will call <span className="text-[#000000] font-bold">+91 {cleanPhone}</span> during{' '}
              <span className="text-[#000000] font-bold">{preferredTime}</span>
              {batchTitle ? ` regarding ${batchTitle}` : ''}.
            </p>
            <button type="button" onClick={closeModal} className="button-primary px-8 py-3">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="inline-flex items-center gap-2 type-caption text-[#545d68] mb-1">
                <PhoneCall className="w-3.5 h-3.5 text-[#000000]" aria-hidden="true" />
                <span>Academic Guidance (Demo)</span>
              </div>
              <h2 className="type-heading-md text-[#000000]">Talk to a counsellor</h2>
              {batchTitle && (
                <p className="type-ui-md text-[#545d68] mt-1">Topic: {batchTitle}</p>
              )}
            </div>

            <div>
              <label htmlFor="cns-name" className="block type-ui-md font-bold text-[#000000] mb-1.5">
                Full name
              </label>
              <input
                id="cns-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="input-plain w-full px-3.5 py-2.5"
              />
            </div>

            <div>
              <label htmlFor="cns-phone" className="block type-ui-md font-bold text-[#000000] mb-1.5">
                Mobile number
              </label>
              <div className="flex gap-2">
                <div className="flex-1 flex items-center bg-[#ffffff] border border-[#929496] rounded-[4px] px-3 min-h-[44px] focus-within:outline focus-within:outline-2 focus-within:outline-[#000000]">
                  <span className="type-ui-md font-bold text-[#000000] pr-2 border-r border-[#cccccc]">
                    +91
                  </span>
                  <input
                    id="cns-phone"
                    type="tel"
                    inputMode="numeric"
                    disabled={otpVerified}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="w-full bg-transparent pl-2.5 py-2 type-ui-md text-[#000000] focus:outline-none"
                  />
                </div>
                {!otpVerified && (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="button-capsule-outlined px-4 py-2 type-ui-md whitespace-nowrap"
                  >
                    {otpSent ? 'Resend' : 'Send OTP'}
                  </button>
                )}
              </div>
            </div>

            {otpSent && !otpVerified && (
              <div className="p-3 bg-[#f0f2f9] border border-[#cccccc] rounded-[12px] space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="cns-otp" className="type-ui-md font-bold text-[#000000]">
                    Verify OTP (demo: 123456)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setOtp('123456');
                      setOtpVerified(true);
                      setError(null);
                    }}
                    className="type-caption font-bold text-[#000000] underline cursor-pointer"
                  >
                    Autofill
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    id="cns-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="input-plain flex-1 px-3 py-2"
                  />
                  <button type="button" onClick={handleVerifyOtp} className="button-capsule px-4 py-2 type-ui-md">
                    Verify
                  </button>
                </div>
              </div>
            )}

            {otpVerified && (
              <p className="inline-flex items-center gap-1.5 type-ui-md text-[#000000]">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>+91 {cleanPhone} verified</span>
              </p>
            )}

            <div>
              <p className="type-ui-md font-bold text-[#000000] mb-2">Preferred callback time</p>
              <div className="flex flex-wrap gap-2">
                {TIME_WINDOWS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPreferredTime(slot)}
                    className={`px-3.5 py-2 min-h-[44px] rounded-[4px] type-caption font-bold cursor-pointer transition-colors ${
                      preferredTime === slot
                        ? 'bg-[#000000] text-[#ffffff]'
                        : 'bg-[#f0f2f9] text-[#000000] border border-[#cccccc] hover:border-[#000000]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p role="alert" className="p-2.5 rounded-[4px] bg-[#f0f2f9] border border-[#000000] type-ui-md text-[#000000]">
                {error}
              </p>
            )}

            <button type="submit" className="button-primary w-full px-6 py-3">
              Request callback
            </button>
          </form>
        )}
      </m.div>
    </m.div>
  );
}
