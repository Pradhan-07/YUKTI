import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutGroup, m, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { MOTION_EASINGS } from '../../lib/motion';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';
import type { DemoRole } from '../../types';
import { UserAvatar } from '../UserAvatar';
import { YuktiLogo } from '../YuktiLogo';
import { NotificationBell } from './NotificationBell';

export interface SidebarItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  badge?: string | number;
}

interface ConsoleShellProps {
  panelTitle: string;
  roleLabel: 'Educator' | 'Admin';
  navItems: SidebarItem[];
  children: React.ReactNode;
}

export function ConsoleShell({
  panelTitle,
  roleLabel,
  navItems,
  children,
}: ConsoleShellProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = useMarketplaceStore((s) => s.user);
  const role = useMarketplaceStore((s) => s.role);
  const setRole = useMarketplaceStore((s) => s.setRole);
  const setCommandPaletteOpen = useMarketplaceStore((s) => s.setCommandPaletteOpen);
  const signOut = useMarketplaceStore((s) => s.signOut);

  const switchRole = (r: DemoRole) => {
    setRole(r);
    if (r === 'student') navigate('/study');
    else if (r === 'educator') navigate('/educator');
    else navigate('/admin');
  };

  const renderLinks = (onPick?: () => void) => (
    <LayoutGroup id={`console-sidebar-${roleLabel}`}>
      <nav className="space-y-1" aria-label={`${roleLabel} navigation`}>
        {navItems.map((item) => {
          const active =
            item.to === '/educator' || item.to === '/admin'
              ? pathname === item.to
              : pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onPick}
              className={`relative flex items-center justify-between gap-3 px-4 py-2.5 rounded-[25px] type-ui-md transition-colors min-h-[44px] ${
                active
                  ? 'text-[#ffffff] font-bold'
                  : 'text-[#000000] hover:bg-[#f0f2f9]'
              }`}
            >
              {active && (
                <m.span
                  layoutId={`console-active-pill-${roleLabel}`}
                  transition={shouldReduceMotion ? { duration: 0 } : MOTION_EASINGS.spring}
                  className="absolute inset-0 rounded-[25px] bg-[#000000]"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-3 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && item.badge !== undefined && Number(item.badge) > 0 && (
                <span
                  className={`relative z-10 px-2 py-0.5 rounded-[6px] type-caption font-bold ${
                    active ? 'bg-[#60cdff] text-[#000000]' : 'bg-[#f0f2f9] text-[#000000]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </LayoutGroup>
  );

  return (
    <div className="min-h-screen flex bg-[#f0f2f9] text-[#000000]">
      {/* Desktop Collapsible 264px Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-[#cccccc] bg-[#ffffff] shrink-0 transition-all ${
          collapsed ? 'w-[84px]' : 'w-[264px]'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#cccccc] flex items-center justify-between">
          {!collapsed && (
            <Link to="/" aria-label="Yukti IAS Home">
              <YuktiLogo tone="dark" size="sm" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-9 h-9 rounded-full border border-[#cccccc] hover:bg-[#f0f2f9] inline-flex items-center justify-center cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <div className="p-3 flex-1 overflow-y-auto">{renderLinks()}</div>

        {!collapsed && (
          <div className="p-4 border-t border-[#cccccc] space-y-2">
            <p className="type-caption text-[#545d68]">Switch demo role</p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['student', 'educator', 'admin'] as DemoRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => switchRole(r)}
                  className={`py-1.5 rounded-[4px] type-caption capitalize font-bold cursor-pointer border ${
                    role === r
                      ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                      : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-[#ffffff] border-b border-[#cccccc] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open console navigation"
              className="lg:hidden w-11 h-11 rounded-full border border-[#cccccc] inline-flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#60cdff] text-[#000000] type-ui-small mr-2">
                {roleLabel}
              </span>
              <span className="type-body-strong text-[#000000] hidden sm:inline">
                {panelTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] border border-[#929496] bg-[#f0f2f9] type-ui-md text-[#545d68] hover:text-[#000000] cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Quick jump</span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#ffffff] border border-[#cccccc] type-caption text-[#000000]">
                ⌘K
              </kbd>
            </button>

            <NotificationBell />

            <Link
              to="/"
              className="button-nav-pill-outlined hidden sm:inline-flex items-center"
            >
              Public site
            </Link>

            <UserAvatar name={user.name} avatarUrl={user.avatarUrl} />

            {user.signedIn ? (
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

        <main className="flex-1 p-6 lg:p-8 space-y-6 bg-[#f0f2f9]">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex lg:hidden">
          <div className="w-72 bg-[#ffffff] h-full p-4 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#cccccc]">
                <YuktiLogo tone="dark" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close drawer"
                  className="w-10 h-10 rounded-full border border-[#cccccc] inline-flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderLinks(() => setMobileOpen(false))}
            </div>
            <div className="pt-4 border-t border-[#cccccc] grid grid-cols-3 gap-1.5">
              {(['student', 'educator', 'admin'] as DemoRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    switchRole(r);
                    setMobileOpen(false);
                  }}
                  className="py-2 rounded-[4px] bg-[#f0f2f9] border border-[#cccccc] type-caption font-bold capitalize"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </div>
  );
}
