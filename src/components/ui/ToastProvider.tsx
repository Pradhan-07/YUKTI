import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../../lib/motion';
import { ToastContext } from '../../lib/toastContext';
import type { ToastItem } from '../../lib/toastContext';

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const shouldReduceMotion = useReducedMotion();

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const duration = toast.durationMs ?? 3600;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id, durationMs: duration }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}

      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-20 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-32px)] sm:w-80 pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const durSec = (t.durationMs ?? 3600) / 1000;
            return (
              <m.div
                key={t.id}
                role="status"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
                transition={{
                  duration: shouldReduceMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.normal,
                  ease: MOTION_EASINGS.out,
                }}
                className="pointer-events-auto relative bg-[#ffffff] text-[#000000] border border-[#000000] rounded-[12px] p-4 shadow-mockup overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    {t.variant === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <p className="type-ui-md font-bold text-[#000000]">{t.title}</p>
                      {t.description && (
                        <p className="type-caption text-[#545d68] mt-0.5">{t.description}</p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(t.id)}
                    aria-label="Dismiss notification"
                    className="p-1 text-[#545d68] hover:text-[#000000] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Shrinking 2px auto-dismiss line */}
                {!shouldReduceMotion && (
                  <m.div
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#000000] origin-left"
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: durSec, ease: 'linear' }}
                  />
                )}
              </m.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
