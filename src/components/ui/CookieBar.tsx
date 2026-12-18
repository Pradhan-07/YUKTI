import { useMarketplaceStore } from '../../store/useMarketplaceStore';

export function CookieBar() {
  const dismissed = useMarketplaceStore((s) => s.cookieDismissed);
  const dismissCookie = useMarketplaceStore((s) => s.dismissCookie);

  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label="Local storage notice"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-30 sm:max-w-sm bg-[#ffffff] border border-[#000000] rounded-[16px] p-4 shadow-mockup flex items-center justify-between gap-3"
    >
      <p className="type-caption text-[#000000]">
        Demo prototype stores cart, study progress, and approvals locally in your browser.
      </p>
      <button
        type="button"
        onClick={dismissCookie}
        className="button-nav-pill-black !py-1.5 !px-4 shrink-0"
      >
        Got it
      </button>
    </div>
  );
}
