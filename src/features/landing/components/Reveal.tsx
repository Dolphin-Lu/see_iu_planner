'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

interface RevealProps {
  delay?: number;
  className?: string;
  children: ReactNode;
}

export function Reveal({ delay = 0, className, children }: RevealProps) {
  const isReduced = useReducedMotion();
  const hiddenState = { opacity: 0, y: 24 };
  const initial = isReduced ? false : hiddenState;
  const transition = { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}
