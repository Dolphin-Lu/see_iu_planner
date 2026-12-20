import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CARD_CYCLE_INTERVAL_MS, CARD_CYCLE_START_TICK } from '~/frontend/views/landing/constants';

export function useCycleTick(): number {
  const isReduced = useReducedMotion();
  const [tick, setTick] = useState(CARD_CYCLE_START_TICK);

  useEffect(() => {
    if (isReduced) return;
    const timerId = window.setInterval(() => {
      setTick((current) => current + 1);
    }, CARD_CYCLE_INTERVAL_MS);
    return () => window.clearInterval(timerId);
  }, [isReduced]);

  return tick;
}
