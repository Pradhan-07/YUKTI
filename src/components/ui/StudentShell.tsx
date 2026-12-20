import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutGroup, m, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Compass,
  FileCheck2,
  HelpCircle,
  Home,
  LogOut,
  Search,
} from 'lucide-react';
import { MOTION_EASINGS } from '../../lib/motion';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';
import { UserAvatar } from '../UserAvatar';
import { YuktiLogo } from '../YuktiLogo';
import { NotificationBell } from './NotificationBell';

const STUDENT_TABS = [
  { label: 'Home', to: '/study', icon: Home },
  { label: 'Explore', to: '/study/explore', icon: Compass },
  { label: 'Tests', to: '/study/tests', icon: FileCheck2 },
  { label: 'Planner', to: '/study/planner', icon: Calendar },
  { label: 'Doubts', to: '/study/doubts', icon: HelpCircle },
];

export function StudentShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const user = useMarketplaceStore((s) => s.user);
  const uiLanguage = useMarketplaceStore((s) => s.uiLanguage);
  const setUiLanguage = useMarketplaceStore((s) => s.setUiLanguage);
  const setCommandPaletteOpen = useMarketplaceStore((s) => s.setCommandPaletteOpen);
  const signOut = useMarketplaceStore((s) => s.signOut);

  return (
    <div className="min-h-screen flex flex-col bg-[#f0f2f9] text-[#000000] pb-20 lg:pb-0">
      <header className="sticky top-0 z-40 h-16 bg-[#ffffff] border-b border-[#cccccc] px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" aria-label="Yukti IAS Home">
            <YuktiLogo tone="dark" size="sm" />
          </Link>
          <LayoutGroup id="student-shell-nav">
            <nav className="hidden lg:flex items-center gap-1" aria-label="Student workspace">
              {[
                { label: 'Home', to: '/study' },
                { label: 'Explore', to: '/study/explore' },
                { label: 'Tests', to: '/study/tests' },
                { label: 'Answer Writing', to: '/study/answer-writing' },
                { label: 'Current Affairs', to: '/study/current-affairs' },
                { label: 'Planner', to: '/study/planner' },
                { label: 'Doubts', to: '/study/doubts' },
                { label: 'Mentorship', to: '/study/mentorship' },
              ].map((item) => {
                const active =
                  item.to === '/study' ? pathname === '/study' : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`relative px-3 py-2 rounded-[25px] type-ui-md transition-colors whitespace-nowrap ${
                      active ? 'text-[#ffffff] font-bold' : 'text-[#000000] hover:bg-[#f0f2f9]'
                    }`}
                  >
                    {active && (
                      <m.span
                        layoutId="student-nav-pill"
                        transition={shouldReduceMotion ? { duration: 0 } : MOTION_EASINGS.spring}
                        className="absolute inset-0 rounded-[25px] bg-[#000000]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-[4px] border border-[#929496] bg-[#f0f2f9] type-caption text-[#000000] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>⌘K</span>
          </button>

          <button
            type="button"
            onClick={() => setUiLanguage(uiLanguage === 'English' ? 'Hindi' : 'English')}
            className="px-3 py-2 rounded-[4px] border border-[#cccccc] bg-[#ffffff] type-ui-small text-[#000000] cursor-pointer"
          >
            {uiLanguage}
          </button>

          {user.signedIn ? (
            <>
              <NotificationBell />

              <Link
                to="/study/profile"
                aria-label="Student profile and settings"
                className="inline-flex items-center justify-center rounded-full"
              >
                <UserAvatar name={user.name} avatarUrl={user.avatarUrl} />
              </Link>

              <button
                type="button"
                onClick={() => {
                  signOut();
                  navigate('/');
                }}
                aria-label="Sign out"
                className="button-nav-pill-outlined inline-flex items-center gap-1.5 !px-3.5 !min-h-[40px] cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="button-nav-pill-black inline-flex items-center !px-4 !min-h-[40px]"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1 min-w-0">{children}</main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Student mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#ffffff] border-t border-[#000000] grid grid-cols-5 h-16"
      >
        {STUDENT_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.to === '/study' ? pathname === '/study' : pathname.startsWith(tab.to);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex flex-col items-center justify-center gap-0.5 type-caption ${
                active ? 'bg-[#000000] text-[#ffffff] font-bold' : 'text-[#000000]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
