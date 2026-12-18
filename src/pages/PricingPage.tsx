import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { siteContent } from '../data';
import { formatINR } from '../lib/format';

export function PricingPage() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly');

  return (
    <div>
      <section className="bg-[#60cdff] text-[#000000] py-14 sm:py-20">
        <div className="container-page space-y-6">
          <div className="max-w-2xl space-y-4">
            <h1 className="type-heading-xl text-[#000000]">Simple, transparent pricing</h1>
            <p className="type-body-lg text-[#000000]">
              Pay only for the subject batches or 1-on-1 mentorship plans you need. Every listing displays educator-specific refund terms upfront.
            </p>
          </div>

          <div className="segmented-control" role="tablist" aria-label="Billing cycle">
            <button
              type="button"
              role="tab"
              aria-selected={billing === 'monthly'}
              onClick={() => setBilling('monthly')}
              data-active={billing === 'monthly'}
              className="segmented-option"
            >
              Monthly view
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billing === 'yearly'}
              onClick={() => setBilling('yearly')}
              data-active={billing === 'yearly'}
              className="segmented-option"
            >
              Annual / Exam cycle
            </button>
          </div>
        </div>
      </section>

      <section className="bg-[#f0f2f9] py-14 sm:py-20">
        <div className="container-page">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {siteContent.pricingPlans.map((plan, idx) => {
              const amount = billing === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
              const isDark = idx === 2;
              return (
                <div
                  key={plan.id}
                  className={`p-8 rounded-[16px] flex flex-col justify-between gap-6 ${
                    isDark
                      ? 'bg-[#000000] text-[#ffffff]'
                      : 'bg-[#ffffff] border border-[#cccccc] text-[#000000]'
                  }`}
                >
                  <div className="space-y-4">
                    <h2 className="type-heading-md">{plan.name}</h2>
                    <p className={`type-body-md ${isDark ? 'text-[#60cdff]' : 'text-[#545d68]'}`}>
                      {plan.tagline}
                    </p>
                    <p className="type-heading-lg">
                      {amount === 0 ? 'Pay per batch' : formatINR(amount)}
                    </p>
                    <ul className="space-y-2.5 pt-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 type-body-md">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={plan.targetRoute}
                    className={`${
                      isDark ? 'button-primary-on-dark' : 'button-primary'
                    } w-full py-3 px-6 inline-flex items-center justify-center`}
                  >
                    {plan.ctaLabel}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
