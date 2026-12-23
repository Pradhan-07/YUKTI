import { createContext, useContext } from 'react';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  durationMs?: number;
  variant?: 'success' | 'error';
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
}

export const ToastContext = createContext<ToastContextValue>({
  pushToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}
