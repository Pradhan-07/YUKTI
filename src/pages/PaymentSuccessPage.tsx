import { Link, useSearchParams } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { CheckDrawIcon } from '../components/MotionPrimitives';
import { formatINR } from '../lib/format';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../lib/motion';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const orders = useMarketplaceStore((s) => s.orders);
  const lastOrderId = useMarketplaceStore((s) => s.lastOrderId);

  const targetId = searchParams.get('orderId') || lastOrderId;
  const order = orders.find((o) => o.id === targetId) ?? orders[0];

  if (!order) {
    return (
      <div className="bg-[#60cdff] py-20 px-4 min-h-[calc(100vh-64px)]">
        <div className="container-page max-w-[560px] bg-[#ffffff] rounded-[16px] border border-[#000000] p-8 text-center space-y-4">
          <h1 className="type-heading-lg text-[#000000]">No recent order found</h1>
          <Link to="/batches" className="button-primary inline-flex items-center">
            Explore batches
          </Link>
        </div>
      </div>
    );
  }

  const isPending = order.status === 'Pending';
  const firstBatch = order.items.find((i) => i.type === 'batch');

  return (
    <div className="relative bg-[#60cdff] py-12 sm:py-16 px-4 min-h-[calc(100vh-64px)] overflow-hidden">
      {/* SKY band wipe flood */}
      {!shouldReduceMotion && (
        <m.div
          aria-hidden="true"
          className="fixed inset-0 bg-[#60cdff] pointer-events-none z-20"
          initial={{ y: '0%' }}
          animate={{ y: '-100%' }}
          transition={{ duration: 0.45, ease: MOTION_EASINGS.out }}
        />
      )}

      <m.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.slow,
          delay: shouldReduceMotion ? 0 : 0.15,
          ease: MOTION_EASINGS.out,
        }}
        className="mx-auto max-w-[680px] rounded-[16px] border border-[#000000] p-6 sm:p-8 bg-[#ffffff] space-y-6 shadow-mockup relative z-10"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-[#000000] text-[#ffffff] inline-flex items-center justify-center shrink-0">
            {isPending ? (
              <Clock className="w-6 h-6" aria-hidden="true" />
            ) : (
              <CheckDrawIcon size={28} strokeColor="#ffffff" duration={0.6} />
            )}
          </div>
          <div className="space-y-1">
            <span className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] type-ui-small text-[#000000]">
              {isPending ? 'Payment pending confirmation' : 'Payment successful'}
            </span>
            <h1 className="type-heading-lg text-[#000000] pt-1">
              {isPending ? 'Awaiting bank confirmation' : 'You are enrolled'}
            </h1>
            <p className="type-ui-md text-[#545d68]">
              Order ID: <strong className="text-[#000000]">{order.id}</strong> • Paid{' '}
              <strong className="text-[#000000]">{formatINR(order.total)}</strong> via {order.paymentMethod}
            </p>
          </div>
        </div>

        <div className="space-y-3 border-y border-[#cccccc] py-5">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <img
                src={item.thumbnail}
                alt={item.title}
                className="w-20 h-15 rounded-[6px] object-cover bg-[#f0f2f9] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="type-body-strong text-[#000000] truncate">{item.title}</p>
                <p className="type-caption text-[#545d68]">
                  {item.educatorOrMentorName} • {item.subtitle}
                </p>
              </div>
              <span className="type-body-strong text-[#000000]">{formatINR(item.price)}</span>
            </div>
          ))}
        </div>

        {isPending ? (
          <div className="p-4 rounded-[12px] bg-[#f0f2f9] type-ui-md text-[#000000]">
            Your payment is marked as Pending in this demo simulation. Once confirmed, your batch unlocks in Study Area.
          </div>
        ) : (
          <p className="type-ui-md text-[#545d68]">
            Access has been linked to <strong className="text-[#000000]">{order.studentPhone}</strong> and unlocked inside your Study area.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Link
            to={firstBatch ? `/study/${firstBatch.itemId}` : '/study'}
            className="button-primary inline-flex items-center"
          >
            Start learning
          </Link>
          <Link to="/purchases" className="button-outlined inline-flex items-center">
            Go to My purchases
          </Link>
        </div>
      </m.div>
    </div>
  );
}
