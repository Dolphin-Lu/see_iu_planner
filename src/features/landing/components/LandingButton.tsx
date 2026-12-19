'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

type LandingButtonVariant = 'solid' | 'outline';

const BASE_CLASS = 'rounded-control px-6 py-3 text-sm font-semibold transition-colors';

const VARIANT_CLASSES: Record<LandingButtonVariant, string> = {
  solid: 'bg-primary text-on-primary hover:bg-primary-hover',
  outline: 'border border-cream/50 text-cream hover:bg-cream/10',
};

interface LandingButtonProps {
  variant: LandingButtonVariant;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}

export function LandingButton({ variant, onClick, className = '', children }: LandingButtonProps) {
  const isReduced = useReducedMotion();
  const hoverState = isReduced ? undefined : { scale: 1.03 };
  const variantClass = VARIANT_CLASSES[variant];
  const fullClassName = `${BASE_CLASS} ${variantClass} ${className}`;

  return (
    <motion.button type="button" onClick={onClick} whileHover={hoverState} className={fullClassName}>
      {children}
    </motion.button>
  );
}
