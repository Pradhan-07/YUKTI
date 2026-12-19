import { Link } from 'react-router-dom';
import { BadgeCheck, Lock, ShieldCheck } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';

export function TrustPage() {
  return (
    <div className="bg-[#ffffff]">
      <SEOHead title="Trust, Safety & Policies — Yukti IAS" description="Educator verification, payment security, and transparent refund policies." />

      <section className="surface-soft-cloud border-b border-[#cccccc] py-14">
        <div className="container-page space-y-3">
          <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#000000]">
            Trust &amp; transparency
          </span>
          <h1 className="type-heading-xl text-[#000000]">How Yukti IAS protects aspirants</h1>
          <p className="type-body-lg text-[#545d68] max-w-[680px]">
            Clear refund windows, verified educator credentials, and official checkout protection.
          </p>
        </div>
      </section>

      <section className="container-page py-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-[16px] border border-[#cccccc] p-6 space-y-3">
          <BadgeCheck className="w-7 h-7 text-[#000000]" aria-hidden="true" />
          <h2 className="type-heading-md text-[#000000]">Verified educators</h2>
          <p className="type-body-md text-[#545d68]">
            The Verified badge is shown only when an educator&apos;s identity, academic credentials, and sample lectures pass admin review.
          </p>
        </div>

        <div className="rounded-[16px] border border-[#cccccc] p-6 space-y-3">
          <Lock className="w-7 h-7 text-[#000000]" aria-hidden="true" />
          <h2 className="type-heading-md text-[#000000]">Payment security</h2>
          <p className="type-body-md text-[#545d68]">
            Pay only on the official Yukti IAS website. We never ask for your UPI PIN, OTP, or bank password over phone or WhatsApp.
          </p>
        </div>

        <div className="rounded-[16px] border border-[#cccccc] p-6 space-y-3">
          <ShieldCheck className="w-7 h-7 text-[#000000]" aria-hidden="true" />
          <h2 className="type-heading-md text-[#000000]">Clear refund windows</h2>
          <p className="type-body-md text-[#545d68]">
            Every batch displays its educator&apos;s exact refund window upfront before you pay. No hidden no-refund surprises.
          </p>
        </div>
      </section>

      <section className="surface-soft-cloud border-t border-[#cccccc] py-12">
        <div className="container-page flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-4 type-link-label">
            <Link to="/privacy" className="text-[#000000] hover:underline">Privacy Policy →</Link>
            <Link to="/terms" className="text-[#000000] hover:underline">Terms of Service →</Link>
            <Link to="/refund-policy" className="text-[#000000] hover:underline">Refund Policy →</Link>
            <Link to="/contact" className="text-[#000000] hover:underline">Grievance &amp; Contact →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
