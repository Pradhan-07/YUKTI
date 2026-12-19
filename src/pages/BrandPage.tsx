import { Download, CheckCircle2, XCircle } from 'lucide-react';
import { MaskLineReveal, SubtleReveal } from '../components/MotionPrimitives';
import { BrandSpinner, YuktiLogo } from '../components/YuktiLogo';
import { SEOHead } from '../components/SEOHead';
import markSvgUrl from '../assets/brand/yukti-mark.svg';
import markSkySvgUrl from '../assets/brand/yukti-mark-sky.svg';
import lockupSvgUrl from '../assets/brand/yukti-lockup.svg';
import lockupDarkSvgUrl from '../assets/brand/yukti-lockup-dark.svg';

const BRAND_ASSETS = [
  { name: 'Primary Mark (SVG)', file: 'yukti-mark.svg', url: markSvgUrl, bg: 'bg-[#ffffff]' },
  { name: 'Sky Variant Mark (SVG)', file: 'yukti-mark-sky.svg', url: markSkySvgUrl, bg: 'bg-[#ffffff]' },
  { name: 'Lockup Light (SVG)', file: 'yukti-lockup.svg', url: lockupSvgUrl, bg: 'bg-[#ffffff]' },
  { name: 'Lockup Dark (SVG)', file: 'yukti-lockup-dark.svg', url: lockupDarkSvgUrl, bg: 'bg-[#000000]' },
];

export function BrandPage() {
  return (
    <div>
      <SEOHead
        title="Brand Guidelines — Yukti IAS"
        description="Official Yukti IAS logo marks, clear-space rules, colour surfaces, and typography tokens."
        canonical="/brand"
      />

      <section className="bg-[#60cdff] text-[#000000] py-14 lg:py-20 border-b border-[#000000]">
        <div className="container-page space-y-4">
          <span className="inline-flex px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] border border-[#000000] type-ui-small">
            Brand Guidelines
          </span>
          <MaskLineReveal immediate>
            <h1 className="type-heading-xl text-[#000000]">Yukti IAS Brand System</h1>
          </MaskLineReveal>
          <p className="type-body-lg text-[#000000] max-w-2xl">
            Logo marks, clear-space rules (half tile width, minimum 16px), surface pairings, and downloadable SVG/PNG assets.
          </p>
        </div>
      </section>

      <section className="bg-[#f0f2f9] py-14 lg:py-20">
        <div className="container-page space-y-12">
          {/* Logo Downloads */}
          <div className="space-y-6">
            <h2 className="type-heading-md text-[#000000]">1. Logo Marks &amp; Lockups</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {BRAND_ASSETS.map((asset, idx) => (
                <SubtleReveal key={asset.file} delay={idx * 0.05}>
                  <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden flex flex-col justify-between h-full">
                    <div className={`p-8 flex items-center justify-center min-h-[140px] ${asset.bg}`}>
                      <img src={asset.url} alt={asset.name} className="max-h-14 w-auto" />
                    </div>
                    <div className="p-4 border-t border-[#cccccc] flex items-center justify-between gap-2">
                      <span className="type-ui-small text-[#000000]">{asset.name}</span>
                      <a
                        href={asset.url}
                        download={asset.file}
                        className="button-capsule !py-1.5 !px-3 type-caption inline-flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>SVG</span>
                      </a>
                    </div>
                  </div>
                </SubtleReveal>
              ))}
            </div>

            <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="type-body-strong text-[#000000]">PWA &amp; Favicon PNG Exports</p>
                <p className="type-caption text-[#545d68]">Pre-exported 16, 32, 48, 180, 192, 512px icons + 1200×630 OG image.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[16, 32, 48, 180, 192, 512].map((s) => (
                  <a
                    key={s}
                    href={`/icons/icon-${s}.png`}
                    download={`yukti-icon-${s}.png`}
                    className="px-3 py-1.5 rounded-[4px] border border-[#cccccc] bg-[#f0f2f9] type-caption font-bold text-[#000000] hover:border-[#000000]"
                  >
                    {s}px
                  </a>
                ))}
                <a
                  href="/og-image.png"
                  download="yukti-og-1200x630.png"
                  className="px-3 py-1.5 rounded-[4px] border border-[#000000] bg-[#000000] type-caption font-bold text-[#ffffff]"
                >
                  OG 1200×630
                </a>
              </div>
            </div>
          </div>

          {/* Clear Space & Surface Variants */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-6 space-y-4">
              <h2 className="type-heading-md text-[#000000]">2. Clear Space &amp; Minimum Size</h2>
              <p className="type-body-md text-[#545d68]">
                Maintain clear space equal to <strong>half the tile width (0.5×)</strong> on all four sides. Minimum rendered mark size is <strong>16px</strong>.
              </p>
              <div className="p-8 rounded-[12px] bg-[#f0f2f9] border border-dashed border-[#000000] flex items-center justify-center">
                <div className="p-4 border border-dashed border-[#002991] bg-[#ffffff]">
                  <YuktiLogo tone="dark" size="lg" />
                </div>
              </div>
              <div className="flex items-center gap-4 pt-2">
                <BrandSpinner size={40} label="Pulsing sun-dot loader" />
                <p className="type-ui-md text-[#545d68]">Loader state: sky sun dot pulses gently inside the V.</p>
              </div>
            </div>

            <div className="rounded-[16px] border border-[#cccccc] bg-[#ffffff] p-6 space-y-4">
              <h2 className="type-heading-md text-[#000000]">3. Surface Rules &amp; Do / Don&apos;t</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-[12px] bg-[#002991] flex items-center justify-center">
                  <YuktiLogo tone="royal" size="md" />
                </div>
                <div className="p-4 rounded-[12px] bg-[#60cdff] flex items-center justify-center">
                  <YuktiLogo tone="sky" size="md" />
                </div>
              </div>
              <ul className="space-y-2 type-ui-md">
                <li className="flex items-center gap-2 text-[#000000]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Use white-tile variant on Royal (`#002991`) and Black (`#000000`).</span>
                </li>
                <li className="flex items-center gap-2 text-[#000000]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Use `yukti-mark-sky` on Sky (`#60cdff`) surfaces.</span>
                </li>
                <li className="flex items-center gap-2 text-[#545d68]">
                  <XCircle className="w-4 h-4 shrink-0 text-[#000000]" aria-hidden="true" />
                  <span>Never recolour, rotate, stretch, or add drop shadows to the mark.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
