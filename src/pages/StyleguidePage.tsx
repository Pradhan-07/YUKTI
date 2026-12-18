import { PhotoCard } from '../components/PhotoCard';
import { StatTile } from '../components/ui/StatTile';

export function StyleguidePage() {
  return (
    <div className="bg-[#ffffff]">
      {/* Header */}
      <section className="bg-[#60cdff] text-[#000000] py-14 border-b border-[#000000]">
        <div className="container-page space-y-2">
          <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] border border-[#000000] type-ui-small">
            Dev Styleguide
          </span>
          <h1 className="type-heading-xl text-[#000000]">Yukti IAS Colour, Surface &amp; Type System</h1>
          <p className="type-body-lg text-[#000000]">
            Allowed surfaces, contrast pairings, button states, PhotoCard treatments, and typography hierarchy.
          </p>
        </div>
      </section>

      {/* Surfaces & Allowed Text */}
      <section className="bg-[#f0f2f9] py-14 border-b border-[#cccccc]">
        <div className="container-page space-y-6">
          <h2 className="type-heading-md text-[#000000]">1. Surfaces &amp; Contrast Rules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-[16px] bg-[#ffffff] border border-[#cccccc] p-6 space-y-2">
              <p className="type-ui-small uppercase text-[#545d68]">Canvas #ffffff</p>
              <p className="type-body-strong text-[#000000]">Ink #000000 primary</p>
              <p className="type-body-md text-[#545d68]">Slate #545d68 body</p>
              <p className="type-body-md text-[#696969]">Gray #696969 (&gt;=16px)</p>
            </div>
            <div className="rounded-[16px] bg-[#60cdff] border border-[#000000] p-6 space-y-2">
              <p className="type-ui-small uppercase text-[#000000]">Sky #60cdff</p>
              <p className="type-body-strong text-[#000000]">Ink #000000 ONLY</p>
              <p className="type-ui-md text-[#000000]">Never slate/gray on sky</p>
            </div>
            <div className="rounded-[16px] bg-[#002991] border border-[#000000] p-6 space-y-2">
              <p className="type-ui-small uppercase text-[#60cdff]">Royal #002991</p>
              <p className="type-body-strong text-[#ffffff]">White #ffffff headings</p>
              <p className="type-ui-md text-[#60cdff]">Sky #60cdff secondary</p>
            </div>
            <div className="rounded-[16px] bg-[#000000] border border-[#000000] p-6 space-y-2">
              <p className="type-ui-small uppercase text-[#60cdff]">Black #000000</p>
              <p className="type-body-strong text-[#ffffff]">White #ffffff text</p>
              <p className="type-ui-md text-[#60cdff]">Sky #60cdff accents</p>
            </div>
          </div>
        </div>
      </section>

      {/* Buttons & Chips */}
      <section className="bg-[#ffffff] py-14 border-b border-[#cccccc]">
        <div className="container-page space-y-6">
          <h2 className="type-heading-md text-[#000000]">2. Buttons, Badges &amp; Chips</h2>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" className="button-primary">Primary (Buy now)</button>
            <button type="button" className="button-primary" disabled>Primary Disabled</button>
            <button type="button" className="button-outlined">Outlined (Add to cart)</button>
            <button type="button" className="button-capsule">Capsule (Explore)</button>
            <button type="button" className="button-capsule-outlined">Capsule Outlined</button>
            <span className="badge-new">New</span>
            <span className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] text-[#000000] type-ui-small">60% off</span>
          </div>
        </div>
      </section>

      {/* PhotoCard on all 4 surfaces */}
      <section className="bg-[#f0f2f9] py-14 border-b border-[#cccccc]">
        <div className="container-page space-y-6">
          <h2 className="type-heading-md text-[#000000]">3. PhotoCard Image Treatments (4 Surfaces)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(['sky', 'royal', 'black', 'soft-cloud'] as const).map((surf) => (
              <div key={surf} className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden">
                <PhotoCard
                  src="/images/batches/yukti-prarambh-foundation-2027-400.webp"
                  alt={`Sample ${surf}`}
                  surface={surf}
                  variant="illustration"
                  aspect="4/3"
                  rounded="top"
                />
                <div className="p-4">
                  <p className="type-card-title text-[#000000] capitalize">{surf}</p>
                  <p className="type-caption text-[#545d68]">Illustration surface treatment</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stat Tiles & Type Scale */}
      <section className="bg-[#ffffff] py-14">
        <div className="container-page space-y-8">
          <h2 className="type-heading-md text-[#000000]">4. Stat Tiles &amp; Type Scale</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatTile label="Hero Royal Tile" value="₹12,66,495" tone="royal" />
            <StatTile label="Hero Black Tile" value="28,500+" tone="black" />
            <StatTile label="White Tile" value="12" tone="white" />
            <StatTile label="White Tile" value="24h SLA" tone="white" />
          </div>
          <div className="space-y-3 border-t border-[#cccccc] pt-6">
            <p className="type-display-xl text-[#000000]">display-xl (96px max, home only)</p>
            <p className="type-heading-xl text-[#000000]">heading-xl (61px max, section headings)</p>
            <p className="type-heading-lg text-[#000000]">heading-lg (39px, app &amp; detail titles)</p>
            <p className="type-card-title text-[#000000]">card-title (24px, batch &amp; mentor titles)</p>
            <p className="type-body-lg text-[#545d68]">body-lg (20px/500, intro &amp; FAQ questions)</p>
            <p className="type-body-md text-[#545d68]">body-md (16px/500, default body copy)</p>
          </div>
        </div>
      </section>
    </div>
  );
}
