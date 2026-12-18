import { Link, useSearchParams } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { FloatingIllustration } from '../components/MotionPrimitives';
import { PhotoCard } from '../components/PhotoCard';
import { MOTION_DURATIONS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function PaymentFailedPage() {
  const [searchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const orders = useMarketplaceStore((s) => s.orders);
  const lastOrderId = useMarketplaceStore((s) => s.lastOrderId);

  const targetId = searchParams.get('orderId') || lastOrderId;
  const order = orders.find((o) => o.id === targetId);

  return (
    <div className="bg-[#f0f2f9] py-12 sm:py-16 px-4 min-h-[calc(100vh-64px)]">
      <m.div
        initial={shouldReduceMotion ? { opacity: 0 } : { x: 0, opacity: 0 }}
        animate={
          shouldReduceMotion
            ? { opacity: 1 }
            : { x: [0, -8, 8, -4, 4, 0], opacity: 1 }
        }
        transition={{ duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.medium }}
        className="mx-auto max-w-[560px] rounded-[16px] border border-[#000000] p-6 sm:p-8 bg-[#ffffff] text-center space-y-5 shadow-mockup"
      >
        <FloatingIllustration className="max-w-[300px] mx-auto">
          <PhotoCard
            src="/images/payment-failed.webp"
            alt="Payment disconnected illustration"
            surface="soft-cloud"
            variant="illustration"
            aspect="4/3"
            rounded="all"
            className="border border-[#cccccc]"
          />
        </FloatingIllustration>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[6px] bg-[#000000] text-[#ffffff] type-ui-small">
          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Payment failed</span>
        </div>

        <h1 className="type-heading-lg text-[#000000]">Payment could not be completed</h1>

        <p className="type-body-md text-[#545d68]">
          {order?.failureReason ||
            'The payment gateway declined this transaction. No amount has been deducted.'}
        </p>

        {order && (
          <p className="type-caption text-[#545d68]">
            Reference Order ID: <strong className="text-[#000000]">{order.id}</strong>
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to={order ? `/checkout/${order.id}` : '/checkout'}
            className="button-primary inline-flex items-center"
          >
            Retry payment
          </Link>
          <Link to="/checkout" className="button-outlined inline-flex items-center">
            Choose another method
          </Link>
        </div>
      </m.div>
    </div>
  );
}
