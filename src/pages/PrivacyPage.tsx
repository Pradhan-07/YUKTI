import { Link } from 'react-router-dom';

export function PrivacyPage() {
  return (
    <div>
      <section className="bg-[#60cdff] text-[#000000] py-12 sm:py-16">
        <div className="container-page max-w-[780px]">
          <h1 className="type-heading-xl text-[#000000]">Privacy &amp; Terms (Demo Prototype)</h1>
        </div>
      </section>
      <section className="bg-[#f0f2f9] py-14 sm:py-20">
        <div className="container-page max-w-[780px] bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-8 space-y-6">
          <p className="type-body-md text-[#545d68]">
            Yukti IAS is a frontend interactive prototype. All demo enrolments, OTP sessions, notes,
            doubts, and planner items are stored locally in your browser&apos;s{' '}
            <code>localStorage</code> and are never transmitted to an external server.
          </p>
          <div className="space-y-4 type-body-md text-[#000000]">
            <h2 className="type-card-title text-[#000000]">1. Refund transparency</h2>
            <p className="type-body-md text-[#545d68]">
              Every educator cohort defines its own refund window (5 to 14 days depending on classes
              watched or materials dispatched). Review the exact policy on each batch page or reach
              out via our{' '}
              <Link to="/contact" className="underline text-[#001c64] font-bold">
                Support desk
              </Link>
              .
            </p>
            <h2 className="type-card-title text-[#000000]">2. Official payment notice</h2>
            <p className="type-body-md text-[#545d68]">
              Always complete purchases directly on the official Yukti IAS checkout route. Yukti IAS
              never asks for OTPs, UPI PINs, or passwords over calls or external messaging links. See{' '}
              <Link to="/purchases" className="underline text-[#001c64] font-bold">
                My purchases
              </Link>{' '}
              for order records.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
