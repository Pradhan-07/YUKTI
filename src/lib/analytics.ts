export type AnalyticsEventName =
  | 'page_view'
  | 'batch_view'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'purchase'
  | 'demo_booked'
  | 'scholarship_started';

export interface AnalyticsEvent {
  id: string;
  name: AnalyticsEventName;
  payload?: Record<string, string | number | boolean>;
  timestamp: string;
}

const listeners = new Set<() => void>();
const events: AnalyticsEvent[] = [];

export function trackEvent(
  name: AnalyticsEventName,
  payload?: Record<string, string | number | boolean>
) {
  events.unshift({
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    payload,
    timestamp: new Date().toLocaleTimeString('en-IN'),
  });
  if (events.length > 50) events.pop();
  listeners.forEach((fn) => fn());
}

export function getAnalyticsEvents(): AnalyticsEvent[] {
  return events;
}

export function subscribeAnalytics(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
