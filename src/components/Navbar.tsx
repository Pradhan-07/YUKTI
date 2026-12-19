import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, m, useReducedMotion } from 'framer-motion';
import { BookOpen, LogOut, Menu, ShoppingBag, X } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASINGS, MOTION_STAGGER } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import { UserAvatar } from './UserAvatar';
import { YuktiLogo } from './YuktiLogo';

const NAV_LINKS = [
  { label: 'Batches', to: '/batches' },
  { label: 'Mentorship', to: '/mentorship' },
  { label: 'Test series', to: '/batches?stage=Prelims' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Blog', to: '/blog' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const user = useMarketplaceStore((s) => s.user);
  const role = useMarketplaceStore((s) => s.role);
  const cart = useMarketplaceStore((s) => s.cart);
  const signOut = useMarketplaceStore((s) => s.signOut);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isNavItemActive = (to: string) => {
    if (to === '/batches?stage=Prelims') {
      return pathname === '/batches' && search.includes('stage=Prelims');
    }
    if (to === '/batches') {
      return pathname.startsWith('/batches') && !search.includes('stage=Prelims');
    }
    return pathname.startsWith(to);
  };

  const activeOrHovered = hoveredLabel ?? NAV_LINKS.find((item) => isNavItemActive(item.to))?.label ?? null;

  return (
    <header
      className={`sticky top-0 z-40 bg-[#ffffff] transition-[border-color] duration-[250ms] ${
        scrolled ? 'border-b border-[#cccccc]' : 'border-b border-transparent'
      }`}
    >
      <div
        className={`container-page flex items-center justify-between gap-4 transition-[height] duration-[250ms] ${
          scrolled ? 'h-16' : 'h-[72px]'
        }`}
      >
        <div className="flex items-center gap-6">
          <Link to="/" aria-label="Yukti IAS Home" className="shrink-0 min-h-[44px] inline-flex items-center">
            <YuktiLogo tone="dark" />
          </Link>

          <LayoutGroup id="desktop-nav">
            <nav
              className="hidden min-[1024px]:flex items-center gap-1"
              aria-label="Primary navigation"
              onMouseLeave={() => setHoveredLabel(null)}
            >
              {NAV_LINKS.map((item) => {
                const showPill = activeOrHovered === item.label;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onMouseEnter={() => setHoveredLabel(item.label)}
                    className="relative px-3.5 py-2 rounded-[25px] type-ui-md text-[#000000] min-h-[44px] inline-flex items-center whitespace-nowrap"
                  >
                    {showPill && (
                      <m.span
                        layoutId="nav-hover-pill"
                        transition={shouldReduceMotion ? { duration: 0 } : MOTION_EASINGS.spring}
                        className="absolute inset-0 rounded-[25px] bg-[#f0f2f9] -z-0"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>
        </div>

        <div className="hidden min-[1024px]:flex items-center gap-3">
          {cart.length > 0 && (
            <Link
              to="/cart"
              aria-label={`Cart with ${cart.length} item`}
              className="button-nav-pill-outlined inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Cart ({cart.length})</span>
            </Link>
          )}

          {user.signedIn ? (
            <>
              <Link
                to={role === 'educator' ? '/educator' : role === 'admin' ? '/admin' : '/study'}
                className="button-nav-pill-outlined inline-flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>{role === 'educator' ? 'Educator' : role === 'admin' ? 'Admin' : 'My study'}</span>
              </Link>
              <Link
                to="/purchases"
                className="px-3 py-2 rounded-[25px] type-ui-md text-[#000000] hover:bg-[#f0f2f9] min-h-[44px] inline-flex items-center gap-2"
              >
                <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size="sm" />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  signOut();
                  navigate('/');
                }}
                aria-label="Sign out"
                className="button-nav-pill-outlined inline-flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-[#000000]" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="button-nav-pill-outlined inline-flex items-center">
                Log in
              </Link>
              <Link to="/login" className="button-nav-pill-black inline-flex items-center">
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile / Tablet controls */}
        <div className="flex min-[1024px]:hidden items-center gap-2">
          {user.signedIn ? (
            <button
              type="button"
              onClick={() => {
                signOut();
                navigate('/');
              }}
              aria-label="Sign out"
              className="button-nav-pill-outlined inline-flex items-center gap-1.5 text-[13px] px-3.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          ) : (
            <Link to="/login" className="button-nav-pill-black inline-flex items-center text-[13px] px-4">
              Sign up
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="w-11 h-11 rounded-full border border-[#000000] bg-[#ffffff] inline-flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Full-screen Right-sliding Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: '0%' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{
              duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.normal,
              ease: MOTION_EASINGS.out,
            }}
            className="min-[1024px]:hidden fixed inset-0 top-[64px] z-50 bg-[#ffffff] border-t border-[#cccccc] px-5 py-6 overflow-y-auto flex flex-col justify-between"
          >
            <div className="space-y-1.5">
              {[...NAV_LINKS, { label: 'Study area', to: '/study' }, { label: 'My purchases', to: '/purchases' }].map(
                (item, idx) => (
                  <m.div
                    key={item.to}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.normal,
                      delay: shouldReduceMotion ? 0 : idx * MOTION_STAGGER.fast,
                      ease: MOTION_EASINGS.out,
                    }}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="block px-4 py-3.5 rounded-[4px] type-body-strong text-[#000000] hover:bg-[#f0f2f9] min-h-[44px]"
                    >
                      {item.label}
                    </Link>
                  </m.div>
                )
              )}
            </div>

            <div className="pt-4 border-t border-[#cccccc] flex flex-col gap-2.5">
              {user.signedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="button-nav-pill-outlined w-full py-3"
                >
                  Sign out ({user.name.split(' ')[0]})
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="button-nav-pill-outlined w-full py-3 inline-flex items-center justify-center"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="button-nav-pill-black w-full py-3 inline-flex items-center justify-center"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
