import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { m, useInView, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { MOTION_EASINGS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import type { DemoRole } from '../types';
import { YuktiLogo } from './YuktiLogo';

const FOOTER_WORDMARK_LETTERS = ['Y', 'U', 'K', 'T', 'I'] as const;

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const role = useMarketplaceStore((s) => s.role);
  const setRole = useMarketplaceStore((s) => s.setRole);
  const resetDemoState = useMarketplaceStore((s) => s.resetDemoState);
  const navigate = useNavigate();

  const handleRoleSwitch = (nextRole: DemoRole) => {
    setRole(nextRole);
    if (nextRole === 'educator') navigate('/educator');
    else if (nextRole === 'admin') navigate('/admin');
    else navigate('/study');
  };

  const shouldReduceMotion = useReducedMotion();
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const wordmarkInView = useInView(wordmarkRef, { once: true, amount: 0.05 });

  const handleScrollTop = () => {
    if (shouldReduceMotion) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const startY = window.scrollY;
    if (startY <= 0) return;
    const duration = 500;
    const startTime = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      window.scrollTo({ top: Math.round(startY * (1 - eased)), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  return (
    <footer className="bg-[#000000] text-[#ffffff] border-t border-[#262626] overflow-x-clip">
      <div className="container-page pt-16 pb-10 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-4">
            <YuktiLogo tone="light" />
            <p className="type-ui-md text-[#cccccc] max-w-sm">
              A multi-educator UPSC Civil Services marketplace combining structured subject batches
              with a dedicated 1-on-1 mentorship section.
            </p>
            <p className="type-caption text-[#cccccc] border border-[#545d68] rounded-[4px] px-3 py-2 inline-block">
              Demo content: Fictional educators, cohorts, prices, and mock payments. No guaranteed-selection claims.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="type-ui-small uppercase text-[#60cdff]">Marketplace</h3>
            <ul className="space-y-2.5 type-ui-md text-[#ffffff]">
              <li><Link to="/batches" className="hover:text-[#60cdff]">Explore batches</Link></li>
              <li><Link to="/mentorship" className="hover:text-[#60cdff]">Mentorship</Link></li>
              <li><Link to="/compare" className="hover:text-[#60cdff]">Compare batches</Link></li>
              <li><Link to="/pricing" className="hover:text-[#60cdff]">Pricing</Link></li>
              <li><Link to="/free" className="hover:text-[#60cdff]">Free resources</Link></li>
              <li><Link to="/scholarship" className="hover:text-[#60cdff]">Scholarship test</Link></li>
              <li><Link to="/community" className="hover:text-[#60cdff]">Community</Link></li>
              <li><Link to="/trust" className="hover:text-[#60cdff]">Trust &amp; safety</Link></li>
              <li><Link to="/brand" className="hover:text-[#60cdff]">Brand kit</Link></li>
              <li><Link to="/blog" className="hover:text-[#60cdff]">Editorial blog</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="type-ui-small uppercase text-[#60cdff]">Learner</h3>
            <ul className="space-y-2.5 type-ui-md text-[#ffffff]">
              <li><Link to="/study" className="hover:text-[#60cdff]">My study area</Link></li>
              <li><Link to="/study/planner" className="hover:text-[#60cdff]">Study planner</Link></li>
              <li><Link to="/study/doubts" className="hover:text-[#60cdff]">Doubt board</Link></li>
              <li><Link to="/purchases" className="hover:text-[#60cdff]">My purchases</Link></li>
              <li><Link to="/login" className="hover:text-[#60cdff]">Log in (OTP)</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <h3 className="type-ui-small uppercase text-[#60cdff]">Demo role-switcher</h3>
            <p className="type-caption text-[#cccccc]">
              Switch perspectives instantly to preview Student study tools, Educator batch publishing, or Admin moderation.
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Demo role switcher">
              {(['student', 'educator', 'admin'] as DemoRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleSwitch(r)}
                  className={`px-4 py-2 rounded-[25px] type-ui-md capitalize cursor-pointer min-h-[44px] border transition-colors ${
                    role === r
                      ? 'bg-[#ffffff] text-[#000000] border-[#ffffff] font-bold'
                      : 'bg-[#000000] text-[#ffffff] border-[#929496] hover:border-[#ffffff]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <Link to="/educator" className="type-caption text-[#cccccc] hover:text-[#ffffff] underline">
                Educator console
              </Link>
              <Link to="/admin" className="type-caption text-[#cccccc] hover:text-[#ffffff] underline">
                Admin moderation
              </Link>
              <button
                type="button"
                onClick={resetDemoState}
                className="inline-flex items-center gap-1.5 type-caption text-[#cccccc] hover:text-[#ffffff] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset demo data</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#545d68] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="type-caption text-[#cccccc]">
            © {CURRENT_YEAR} Yukti IAS (Interactive Frontend Prototype).
          </p>
          <div className="flex flex-wrap items-center gap-6 type-caption text-[#ffffff]">
            <Link to="/contact" className="hover:text-[#60cdff]">Contact &amp; Support</Link>
            <Link to="/privacy" className="hover:text-[#60cdff]">Privacy &amp; Terms</Link>
            <span className="text-[#cccccc]">IN • English / हिन्दी</span>
          </div>
        </div>
      </div>

      {/* Giant decorative YUKTI footer wordmark */}
      <div
        ref={wordmarkRef}
        aria-hidden="true"
        onClick={handleScrollTop}
        title="Back to top"
        className="w-full overflow-hidden pt-4 select-none cursor-pointer"
      >
        <div className="w-full flex items-end justify-center overflow-hidden">
          <div className="flex items-end justify-center whitespace-nowrap translate-y-[9%]">
            {FOOTER_WORDMARK_LETTERS.map((char, idx) => (
              <span key={char} className="inline-block overflow-hidden">
                <m.span
                  className="inline-block text-[#60cdff] hover:text-[#ffffff] font-black tracking-normal transition-colors duration-150"
                  style={{
                    fontFamily: 'var(--font-display)',
                    lineHeight: 0.8,
                    fontSize: 'clamp(88px, 23vw, 380px)',
                  }}
                  initial={shouldReduceMotion ? { opacity: 1 } : { y: '110%' }}
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : wordmarkInView
                        ? { y: '0%' }
                        : { y: '110%' }
                  }
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : { y: -12, transition: { duration: 0.15, delay: 0, ease: MOTION_EASINGS.out } }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.7,
                    delay: shouldReduceMotion ? 0 : idx * 0.09,
                    ease: MOTION_EASINGS.out,
                  }}
                >
                  {char}
                </m.span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
