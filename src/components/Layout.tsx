import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { AlertCircle, PhoneCall, X } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import { CounsellorModal } from './CounsellorModal';
import { Footer } from './Footer';
import { LoginModal } from './LoginModal';
import { TopScrollProgressBar } from './MotionPrimitives';
import { Navbar } from './Navbar';
import { CommandPalette } from './ui/CommandPalette';
import { CookieBar } from './ui/CookieBar';
import { StudentShell } from './ui/StudentShell';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  const openCounsellorModal = useMarketplaceStore((s) => s.openCounsellorModal);
  const authError = useMarketplaceStore((s) => s.authError);
  const setAuthError = useMarketplaceStore((s) => s.setAuthError);

  const shouldReduceMotion = useReducedMotion();
  const isConsoleRoute = pathname.startsWith('/educator') || pathname.startsWith('/admin');
  const isStudentAppRoute = pathname.startsWith('/study');

  const hideFloatingCounsellor =
    isConsoleRoute ||
    isStudentAppRoute ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/cart') ||
    pathname.startsWith('/payment') ||
    pathname.startsWith('/login');

  if (isConsoleRoute) {
    return (
      <>
        {children}
        <CommandPalette />
        <LoginModal />
      </>
    );
  }

  if (isStudentAppRoute) {
    return (
      <>
        <StudentShell>{children}</StudentShell>
        <CommandPalette />
        <LoginModal />
        <CounsellorModal />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#ffffff] text-[#000000] overflow-x-clip">
      <Navbar />
      <TopScrollProgressBar />
      {authError && !pathname.startsWith('/study') && pathname !== '/login' && (
        <div
          role="alert"
          className="bg-[#f0f2f9] border-b border-[#cccccc] px-4 py-3 text-[#000000] type-ui-md"
        >
          <div className="container-page flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              aria-label="Dismiss sign-in error"
              className="p-1 rounded-[4px] hover:bg-[#ffffff] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      <main className="flex-1 min-w-0">
        {children}
      </main>
      <Footer />

      {!hideFloatingCounsellor && (
        <m.button
          type="button"
          aria-label="Talk to a counsellor"
          onClick={() => openCounsellorModal(null)}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
          transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASINGS.out }}
          className="button-capsule fixed bottom-6 right-6 z-30 !p-3 min-[752px]:!py-3 min-[752px]:!px-5 inline-flex items-center gap-2 shadow-mockup"
        >
          <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden min-[752px]:inline">Talk to a counsellor</span>
        </m.button>
      )}

      <CookieBar />
      <CommandPalette />
      <LoginModal />
      <CounsellorModal />
    </div>
  );
}
