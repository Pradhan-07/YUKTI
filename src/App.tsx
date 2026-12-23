import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion';
import { Intro } from './components/Intro';
import { Layout } from './components/Layout';
import { BrandSpinner } from './components/YuktiLogo';
import { ToastProvider } from './components/ui/ToastProvider';
import { MOTION_DURATIONS, MOTION_EASINGS } from './lib/motion';
import { MotionAppContext } from './lib/motionContext';
import { getSupabaseClient, isSupabaseConfigured } from './lib/supabase';
import {
  extractBasicUserFromSession,
  hydratePublicCatalogFromSupabase,
  hydrateUserWorkspaceFromSupabase,
} from './lib/supabaseSync';
import { useToast } from './lib/toastContext';
import { useMarketplaceStore } from './store/useMarketplaceStore';
import { AdminPanel } from './pages/admin/AdminPanel';
import { AnswerWritingPage } from './pages/AnswerWritingPage';
import { BatchDetailPage } from './pages/BatchDetailPage';
import { BatchesPage } from './pages/BatchesPage';
import { BlogDetailPage, BlogListPage } from './pages/BlogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ComparePage } from './pages/ComparePage';
import { ContactPage } from './pages/ContactPage';
import { CurrentAffairsPage } from './pages/CurrentAffairsPage';
import { EducatorPanel } from './pages/educator/EducatorPanel';
import { HomePage } from './pages/HomePage';
import { LiveClassroomPage } from './pages/LiveClassroomPage';
import { LoginPage } from './pages/LoginPage';
import { MentorDetailPage } from './pages/MentorDetailPage';
import { MentorshipPage } from './pages/MentorshipPage';
import { MotionShowcasePage } from './pages/MotionShowcasePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PaymentFailedPage } from './pages/PaymentFailedPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { PricingPage } from './pages/PricingPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { PurchasesPage } from './pages/PurchasesPage';
import {
  StudentHelpReferPage,
  StudentProfilePage,
  StudentWishlistPage,
} from './pages/StudentExtrasPage';
import { StudentMentorshipPage } from './pages/StudentMentorshipPage';
import { StudentOnboardingPage } from './pages/StudentOnboardingPage';
import { StudyBatchPage } from './pages/StudyBatchPage';
import { StudyDoubtsPage } from './pages/StudyDoubtsPage';
import { StudyHomePage } from './pages/StudyHomePage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { StyleguidePage } from './pages/StyleguidePage';
import { TestSeriesPage } from './pages/TestSeriesPage';
import { WatchLecturePage } from './pages/WatchLecturePage';

const BrandPage = lazy(() => import('./pages/BrandPage').then((m) => ({ default: m.BrandPage })));
const EducatorProfilePage = lazy(() => import('./pages/EducatorProfilePage').then((m) => ({ default: m.EducatorProfilePage })));
const FreeResourcesPage = lazy(() => import('./pages/FreeResourcesPage').then((m) => ({ default: m.FreeResourcesPage })));
const ScholarshipPage = lazy(() => import('./pages/ScholarshipPage').then((m) => ({ default: m.ScholarshipPage })));
const CommunityPage = lazy(() => import('./pages/CommunityPage').then((m) => ({ default: m.CommunityPage })));
const TrustPage = lazy(() => import('./pages/TrustPage').then((m) => ({ default: m.TrustPage })));
const AnalyticsDevPage = lazy(() => import('./pages/AnalyticsDevPage').then((m) => ({ default: m.AnalyticsDevPage })));

type AppRealm = 'public' | 'student' | 'educator' | 'admin';

function getRealm(pathname: string): AppRealm {
  if (pathname.startsWith('/study')) return 'student';
  if (pathname === '/educator' || pathname.startsWith('/educator/')) return 'educator';
  if (pathname.startsWith('/admin')) return 'admin';
  return 'public';
}

const REALM_WIPE_COLORS: Record<AppRealm, string> = {
  public: '#60cdff',
  student: '#60cdff',
  educator: '#002991',
  admin: '#000000',
};

function AppShellRouter() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [wipeColor, setWipeColor] = useState<string | null>(null);
  const [wipeStage, setWipeStage] = useState<'cover' | 'away'>('cover');
  const prevRealmRef = useRef<AppRealm>(getRealm(location.pathname));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const nextRealm = getRealm(location.pathname);
    if (nextRealm !== prevRealmRef.current) {
      prevRealmRef.current = nextRealm;
      if (!shouldReduceMotion) {
        let t1 = 0;
        let t2 = 0;
        const raf = window.requestAnimationFrame(() => {
          setWipeColor(REALM_WIPE_COLORS[nextRealm]);
          setWipeStage('cover');
          t1 = window.setTimeout(() => setWipeStage('away'), 400);
          t2 = window.setTimeout(() => setWipeColor(null), 820);
        });
        return () => {
          window.cancelAnimationFrame(raf);
          window.clearTimeout(t1);
          window.clearTimeout(t2);
        };
      }
    }
  }, [location.pathname, shouldReduceMotion]);

  // Key route transitions by top-level route section so sub-tab switches inside consoles stay seamless
  const realm = getRealm(location.pathname);
  const transitionKey =
    realm === 'educator' ? '/educator' : realm === 'admin' ? '/admin' : location.pathname;

  return (
    <>
      <Layout>
        <AnimatePresence mode="wait">
          <m.div
            key={transitionKey}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{
              duration: shouldReduceMotion
                ? MOTION_DURATIONS.fast
                : MOTION_DURATIONS.normal,
              ease: MOTION_EASINGS.out,
            }}
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/batches" element={<BatchesPage />} />
              <Route path="/batches/:id" element={<BatchDetailPage />} />
              <Route path="/compare" element={<ComparePage />} />

              <Route path="/mentorship" element={<MentorshipPage />} />
              <Route path="/mentorship/:id" element={<MentorDetailPage />} />

              <Route path="/cart" element={<CheckoutPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/checkout/:orderId" element={<CheckoutPage />} />
              <Route path="/payment/success" element={<PaymentSuccessPage />} />
              <Route path="/payment/failed" element={<PaymentFailedPage />} />
              <Route path="/purchases" element={<PurchasesPage />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/auth" element={<Navigate to="/login" replace />} />

              {/* Student Experience */}
              <Route path="/study" element={<StudyHomePage />} />
              <Route path="/study/onboarding" element={<StudentOnboardingPage />} />
              <Route path="/study/explore" element={<BatchesPage />} />
              <Route path="/study/tests" element={<TestSeriesPage />} />
              <Route path="/study/tests/:testId" element={<TestSeriesPage />} />
              <Route path="/study/answer-writing" element={<AnswerWritingPage />} />
              <Route path="/study/current-affairs" element={<CurrentAffairsPage />} />
              <Route path="/study/mentorship" element={<StudentMentorshipPage />} />
              <Route path="/study/planner" element={<StudyPlannerPage />} />
              <Route path="/study/doubts" element={<StudyDoubtsPage />} />
              <Route path="/study/wishlist" element={<StudentWishlistPage />} />
              <Route path="/study/profile" element={<StudentProfilePage />} />
              <Route path="/study/help" element={<StudentHelpReferPage mode="help" />} />
              <Route path="/study/refer" element={<StudentHelpReferPage mode="refer" />} />
              <Route path="/study/achievements" element={<StudentHelpReferPage mode="achievements" />} />
              <Route path="/study/live/:lectureId" element={<LiveClassroomPage />} />
              <Route path="/study/:batchId" element={<StudyBatchPage />} />
              <Route path="/study/:batchId/watch/:lectureId" element={<WatchLecturePage />} />
              <Route path="/dashboard" element={<Navigate to="/study" replace />} />

              {/* Educator Panel */}
              <Route path="/educator/*" element={<EducatorPanel />} />

              {/* Admin Panel */}
              <Route path="/admin/*" element={<AdminPanel />} />

              {/* Info & Legal */}
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/blog" element={<BlogListPage />} />
              <Route path="/blog/:slug" element={<BlogDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<PrivacyPage />} />
              <Route path="/refund-policy" element={<PrivacyPage />} />
              <Route path="/styleguide" element={<StyleguidePage />} />
              <Route path="/motion" element={<MotionShowcasePage />} />
              <Route
                path="/brand"
                element={
                  <Suspense fallback={<div className="py-24 flex justify-center"><BrandSpinner /></div>}>
                    <BrandPage />
                  </Suspense>
                }
              />
              <Route
                path="/educators/:slug"
                element={
                  <Suspense fallback={<div className="py-24 flex justify-center"><BrandSpinner /></div>}>
                    <EducatorProfilePage />
                  </Suspense>
                }
              />
              <Route
                path="/free"
                element={
                  <Suspense fallback={<div className="py-24 flex justify-center"><BrandSpinner /></div>}>
                    <FreeResourcesPage />
                  </Suspense>
                }
              />
              <Route
                path="/scholarship"
                element={
                  <Suspense fallback={<div className="py-24 flex justify-center"><BrandSpinner /></div>}>
                    <ScholarshipPage />
                  </Suspense>
                }
              />
              <Route
                path="/community"
                element={
                  <Suspense fallback={<div className="py-24 flex justify-center"><BrandSpinner /></div>}>
                    <CommunityPage />
                  </Suspense>
                }
              />
              <Route
                path="/trust"
                element={
                  <Suspense fallback={<div className="py-24 flex justify-center"><BrandSpinner /></div>}>
                    <TrustPage />
                  </Suspense>
                }
              />
              <Route
                path="/analytics"
                element={
                  <Suspense fallback={<div className="py-24 flex justify-center"><BrandSpinner /></div>}>
                    <AnalyticsDevPage />
                  </Suspense>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </m.div>
        </AnimatePresence>
      </Layout>

      {/* Hard-cut role wipe transition */}
      {wipeColor && !shouldReduceMotion && (
        <m.div
          aria-hidden="true"
          className="fixed inset-0 z-[90] pointer-events-none"
          style={{ backgroundColor: wipeColor }}
          initial={{ y: '100%' }}
          animate={{ y: wipeStage === 'cover' ? '0%' : '-100%' }}
          transition={{
            duration: MOTION_DURATIONS.medium,
            ease: wipeStage === 'cover' ? MOTION_EASINGS.inOut : MOTION_EASINGS.out,
          }}
        />
      )}
    </>
  );
}

function SupabaseBootstrap() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pushToast } = useToast();
  const applySupabaseCatalog = useMarketplaceStore((s) => s.applySupabaseCatalog);
  const applySupabaseSession = useMarketplaceStore((s) => s.applySupabaseSession);
  const applySupabaseWorkspace = useMarketplaceStore((s) => s.applySupabaseWorkspace);
  const setAuthChecking = useMarketplaceStore((s) => s.setAuthChecking);
  const setAuthError = useMarketplaceStore((s) => s.setAuthError);
  const signOut = useMarketplaceStore((s) => s.signOut);
  const hadOAuthParamsRef = useRef(
    typeof window !== 'undefined' &&
      (window.location.search.includes('code=') ||
        window.location.hash.includes('access_token='))
  );
  const initialPathRef = useRef(location.pathname);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const oauthErr =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');
    if (oauthErr) {
      setAuthError(oauthErr);
      pushToast({
        title: 'Google sign-in failed',
        description: oauthErr,
        durationMs: 8000,
        variant: 'error',
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [pushToast, setAuthError]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let active = true;

    if (hadOAuthParamsRef.current) {
      setAuthChecking(true);
    }

    void hydratePublicCatalogFromSupabase().then((catalog) => {
      if (active && catalog) {
        applySupabaseCatalog(catalog);
      }
    });

    const syncSession = (
      session: Parameters<typeof extractBasicUserFromSession>[0] | null,
      isSignInEvent = false
    ) => {
      if (!active || !session) return;
      applySupabaseSession(extractBasicUserFromSession(session));

      if (
        isSignInEvent &&
        hadOAuthParamsRef.current &&
        (initialPathRef.current === '/' || initialPathRef.current === '/login')
      ) {
        hadOAuthParamsRef.current = false;
        navigate('/study', { replace: true });
      } else if (hadOAuthParamsRef.current && window.location.search.includes('code=')) {
        hadOAuthParamsRef.current = false;
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      void hydrateUserWorkspaceFromSupabase(session).then((workspace) => {
        if (active && workspace) {
          applySupabaseWorkspace(workspace);
        }
      });
    };

    void (async () => {
      try {
        const initRes = await supabase.auth.initialize();
        if (!active) return;
        if (initRes.error) {
          setAuthError(initRes.error.message);
          pushToast({
            title: 'Google sign-in failed',
            description: initRes.error.message,
            durationMs: 8000,
            variant: 'error',
          });
          if (window.location.search.includes('code=') || window.location.hash.includes('access_token=')) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
          return;
        }
        const { data, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error) {
          setAuthError(error.message);
          pushToast({
            title: 'Sign-in could not complete',
            description: error.message,
            durationMs: 8000,
            variant: 'error',
          });
          return;
        }
        if (data.session) {
          syncSession(data.session, true);
        }
      } finally {
        setAuthChecking(false);
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (session) {
        syncSession(session, event === 'SIGNED_IN' || event === 'INITIAL_SESSION');
      } else if (event === 'SIGNED_OUT' && useMarketplaceStore.getState().user.signedIn) {
        signOut();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [
    applySupabaseCatalog,
    applySupabaseSession,
    applySupabaseWorkspace,
    navigate,
    pushToast,
    setAuthChecking,
    setAuthError,
    signOut,
  ]);

  return null;
}

export function App() {
  const skipViaFlag =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('nointro') === '1' ||
      window.location.search.includes('code=') ||
      window.location.search.includes('error=') ||
      window.location.hash.includes('access_token=') ||
      window.location.hash.includes('error='));

  const [showIntro, setShowIntro] = useState(!skipViaFlag);
  const [introDoneOrRevealing, setIntroDoneOrRevealing] = useState(skipViaFlag);
  const [srStatus, setSrStatus] = useState('');
  const appWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = appWrapperRef.current;
    if (!el) return;
    if (showIntro) {
      el.setAttribute('inert', '');
    } else {
      el.removeAttribute('inert');
    }
  }, [showIntro]);

  const handleRevealStart = useCallback(() => {
    setIntroDoneOrRevealing(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setIntroDoneOrRevealing(true);
    setSrStatus('Loaded');
    document.body.setAttribute('tabindex', '-1');
    document.body.focus({ preventScroll: true });
  }, []);

  return (
    <LazyMotion features={domAnimation}>
      <MotionAppContext.Provider
        value={{
          introDoneOrRevealing,
          heroLineStartDelay: skipViaFlag ? 0 : 0.04,
        }}
      >
        <ToastProvider>
          <div aria-live="polite" className="sr-only">
            {srStatus}
          </div>

          <div ref={appWrapperRef}>
            <BrowserRouter>
              <SupabaseBootstrap />
              <AppShellRouter />
            </BrowserRouter>
          </div>

          {showIntro && (
            <Intro onRevealStart={handleRevealStart} onComplete={handleIntroComplete} />
          )}
        </ToastProvider>
      </MotionAppContext.Provider>
    </LazyMotion>
  );
}

export default App;
