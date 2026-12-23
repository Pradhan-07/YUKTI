import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';

const STATIC_COMMANDS = [
  { label: 'Home', group: 'Public', to: '/' },
  { label: 'Explore Batches', group: 'Public', to: '/batches' },
  { label: 'Compare Batches', group: 'Public', to: '/compare' },
  { label: 'Mentorship Directory', group: 'Public', to: '/mentorship' },
  { label: 'Login (Google Sign-In)', group: 'Public', to: '/login' },
  { label: 'Student Study Dashboard', group: 'Student', to: '/study' },
  { label: 'Daily Study Planner', group: 'Student', to: '/study/planner' },
  { label: 'Doubt Board', group: 'Student', to: '/study/doubts' },
  { label: 'Mains Answer Writing', group: 'Student', to: '/study/answer-writing' },
  { label: 'Daily Current Affairs', group: 'Student', to: '/study/current-affairs' },
  { label: 'Test Series Hub', group: 'Student', to: '/study/tests' },
  { label: 'My Purchases & Invoices', group: 'Student', to: '/purchases' },
  { label: 'Educator Dashboard', group: 'Educator', to: '/educator' },
  { label: 'Educator Onboarding', group: 'Educator', to: '/educator/onboarding' },
  { label: 'Educator Batch Wizard', group: 'Educator', to: '/educator/batches/new' },
  { label: 'Educator Doubt Inbox', group: 'Educator', to: '/educator/doubts' },
  { label: 'Admin Moderation Console', group: 'Admin', to: '/admin' },
  { label: 'Admin CMS & Ticker', group: 'Admin', to: '/admin/cms' },
  { label: 'Admin Payouts & Orders', group: 'Admin', to: '/admin/orders' },
];

export function CommandPalette() {
  const open = useMarketplaceStore((s) => s.commandPaletteOpen);
  const setOpen = useMarketplaceStore((s) => s.setCommandPaletteOpen);
  const batches = useMarketplaceStore((s) => s.batches);
  const navigate = useNavigate();

  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const batchCmds = batches
      .filter((b) => b.status === 'approved')
      .map((b) => ({
        label: b.title,
        group: `Batch • ${b.categoryTag}`,
        to: `/batches/${b.slug}`,
      }));
    const all = [...STATIC_COMMANDS, ...batchCmds];
    if (!q) return all.slice(0, 10);
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    );
  }, [query, batches]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-[560px] bg-[#ffffff] rounded-[16px] border border-[#000000] shadow-mockup overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#cccccc]">
          <Search className="w-4 h-4 text-[#545d68] shrink-0" aria-hidden="true" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any page, role screen, or batch..."
            className="w-full bg-transparent type-body-md text-[#000000] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close palette"
            className="w-8 h-8 rounded-full hover:bg-[#f0f2f9] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto divide-y divide-[#f0f2f9]">
          {results.length === 0 ? (
            <p className="p-6 text-center type-ui-md text-[#545d68]">
              No matching routes or batches.
            </p>
          ) : (
            results.map((item) => (
              <button
                key={`${item.group}-${item.to}`}
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery('');
                  navigate(item.to);
                }}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#f0f2f9] cursor-pointer"
              >
                <div>
                  <p className="type-body-strong text-[#000000]">{item.label}</p>
                  <p className="type-caption text-[#545d68]">{item.group}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#000000]" aria-hidden="true" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
