import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { Bell } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../../lib/motion';
import { useMarketplaceStore } from '../../store/useMarketplaceStore';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [swingKey, setSwingKey] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const notifications = useMarketplaceStore((s) => s.notifications);
  const role = useMarketplaceStore((s) => s.role);
  const markAllRead = useMarketplaceStore((s) => s.markAllNotificationsRead);

  const relevant = notifications.filter(
    (n) => n.targetRole === 'all' || n.targetRole === role
  );
  const unreadCount = relevant.filter((n) => !n.read).length;
  const prevCountRef = useRef(unreadCount);

  useEffect(() => {
    if (unreadCount > prevCountRef.current) {
      setSwingKey((k) => k + 1);
    }
    prevCountRef.current = unreadCount;
  }, [unreadCount]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="w-11 h-11 rounded-full border border-[#cccccc] bg-[#ffffff] hover:bg-[#f0f2f9] inline-flex items-center justify-center relative cursor-pointer"
      >
        <m.span
          key={swingKey}
          animate={
            !shouldReduceMotion && unreadCount > 0
              ? { rotate: [0, -14, 14, -8, 8, 0] }
              : undefined
          }
          transition={{ duration: 0.55, ease: MOTION_EASINGS.out }}
          className="inline-flex"
        >
          <Bell className="w-4 h-4 text-[#000000]" aria-hidden="true" />
        </m.span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#000000] text-[#ffffff] type-caption font-bold inline-flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASINGS.out }}
            style={{ transformOrigin: 'top right' }}
            className="absolute right-0 mt-2 w-80 bg-[#ffffff] rounded-[16px] border border-[#000000] shadow-mockup z-50 overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#cccccc] flex items-center justify-between">
              <span className="type-body-strong text-[#000000]">Notifications</span>
              <button
                type="button"
                onClick={markAllRead}
                className="type-caption text-[#000000] underline font-bold cursor-pointer"
              >
                Mark all read
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#f0f2f9]">
              {relevant.length === 0 ? (
                <p className="p-4 type-ui-md text-[#545d68]">No notifications yet.</p>
              ) : (
                relevant.map((n) => (
                  <div key={n.id} className={`p-3.5 space-y-1 ${n.read ? 'bg-[#ffffff]' : 'bg-[#f0f2f9]'}`}>
                    <p className="type-ui-md font-bold text-[#000000]">{n.title}</p>
                    <p className="type-caption text-[#545d68]">{n.body}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="type-caption text-[#696969]">{n.createdAt}</span>
                      {n.linkTo && (
                        <Link
                          to={n.linkTo}
                          onClick={() => setOpen(false)}
                          className="type-caption text-[#000000] font-bold underline"
                        >
                          Open
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
