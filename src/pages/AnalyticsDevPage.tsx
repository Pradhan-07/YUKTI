import { useEffect, useState } from 'react';
import { getAnalyticsEvents, subscribeAnalytics, type AnalyticsEvent } from '../lib/analytics';
import { SEOHead } from '../components/SEOHead';

export function AnalyticsDevPage() {
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => getAnalyticsEvents());

  useEffect(() => {
    return subscribeAnalytics(() => setEvents(getAnalyticsEvents()));
  }, []);

  return (
    <div className="bg-[#ffffff]">
      <SEOHead title="Analytics Event Log (Dev) — Yukti IAS" />
      <section className="surface-soft-cloud border-b border-[#cccccc] py-10">
        <div className="container-page">
          <h1 className="type-heading-lg text-[#000000]">Mock Analytics Event Bus</h1>
          <p className="type-body-md text-[#545d68]">
            Live stream of page_view, batch_view, add_to_cart, begin_checkout, purchase, demo_booked, and scholarship_started.
          </p>
        </div>
      </section>

      <section className="container-page py-10">
        {events.length === 0 ? (
          <p className="type-body-md text-[#545d68]">No events fired yet. Navigate around the app to see events appear.</p>
        ) : (
          <div className="space-y-3">
            {events.map((ev) => (
              <div key={ev.id} className="rounded-[12px] border border-[#cccccc] p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded-[4px] bg-[#000000] text-[#ffffff] type-ui-small">{ev.name}</span>
                  <pre className="type-caption text-[#545d68] mt-2">{JSON.stringify(ev.payload ?? {}, null, 2)}</pre>
                </div>
                <span className="type-caption text-[#545d68]">{ev.timestamp}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
