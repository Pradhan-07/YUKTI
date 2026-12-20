import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { MOTION_EASINGS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import { OtpLoginFlow } from './OtpLoginFlow';

export function LoginModal() {
  const open = useMarketplaceStore((s) => s.loginModalOpen);
  const signedIn = useMarketplaceStore((s) => s.user.signedIn);
  const redirectPath = useMarketplaceStore((s) => s.loginRedirectPath);
  const closeLoginModal = useMarketplaceStore((s) => s.closeLoginModal);
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();

  useEffect(() => {
    if (open && signedIn) {
      closeLoginModal();
    }
  }, [open, signedIn, closeLoginModal]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLoginModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeLoginModal]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to Yukti IAS"
          onClick={closeLoginModal}
        >
          <m.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2, ease: MOTION_EASINGS.out }}
            className="w-full max-w-[440px] bg-[#ffffff] rounded-[16px] border border-[#cccccc] p-6 relative shadow-mockup"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeLoginModal}
              aria-label="Close sign in dialog"
              className="absolute top-4 right-4 w-10 h-10 rounded-full border border-[#929496] bg-[#ffffff] hover:bg-[#f0f2f9] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4 text-[#000000]" aria-hidden="true" />
            </button>

            <OtpLoginFlow
              compact
              redirectPath={redirectPath}
              onSuccess={(role) => {
                closeLoginModal();
                if (redirectPath) {
                  navigate(redirectPath);
                } else if (role === 'educator') {
                  navigate('/educator');
                } else if (role === 'admin') {
                  navigate('/admin');
                }
              }}
            />
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
