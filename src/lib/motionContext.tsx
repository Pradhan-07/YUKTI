import { createContext, useContext } from 'react';

interface MotionAppContextValue {
  introDoneOrRevealing: boolean;
  heroLineStartDelay: number;
}

export const MotionAppContext = createContext<MotionAppContextValue>({
  introDoneOrRevealing: true,
  heroLineStartDelay: 0,
});

export function useMotionApp() {
  return useContext(MotionAppContext);
}
