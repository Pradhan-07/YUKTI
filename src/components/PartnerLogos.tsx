export function PartnerLogos() {
  return (
    <div className="flex flex-wrap items-center gap-6 sm:gap-10" aria-label="Partner UPSC educator collectives">
      <div className="inline-flex items-center gap-2 h-6 text-[#000000] opacity-85">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="7" height="16" rx="1.5" fill="currentColor" />
          <rect x="13" y="8" width="8" height="12" rx="1.5" stroke="currentColor" strokeWidth="2" />
        </svg>
        <span className="type-ui-md font-bold">Samhita Prep</span>
      </div>

      <div className="inline-flex items-center gap-2 h-6 text-[#000000] opacity-85">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
          <path d="M8 15L12 7L16 15H8Z" fill="currentColor" />
        </svg>
        <span className="type-ui-md font-bold">Aarohan Collective</span>
      </div>

      <div className="inline-flex items-center gap-2 h-6 text-[#000000] opacity-85">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="13" width="4" height="7" fill="currentColor" />
          <rect x="10" y="9" width="4" height="11" fill="currentColor" />
          <rect x="17" y="4" width="4" height="16" fill="currentColor" />
        </svg>
        <span className="type-ui-md font-bold">Bodhi Civil Labs</span>
      </div>

      <div className="inline-flex items-center gap-2 h-6 text-[#000000] opacity-85">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
          <path d="M4 12H20M12 4C14.5 7 14.5 17 12 20" stroke="currentColor" strokeWidth="1.75" />
        </svg>
        <span className="type-ui-md font-bold">Manthan Vidyapeeth</span>
      </div>
    </div>
  );
}
