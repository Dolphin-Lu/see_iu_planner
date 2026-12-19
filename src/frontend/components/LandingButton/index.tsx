import type { ReactNode } from 'react';

type LandingButtonVariant = 'solid' | 'outline';
type LandingButtonSize = 'sm' | 'lg';

const BASE_CLASS = 'rounded-full transition-colors duration-150';

const VARIANT_CLASSES: Record<LandingButtonVariant, string> = {
  solid: 'bg-accent text-on-accent hover:bg-accent-hover font-bold',
  outline: 'border border-on-primary/30 text-on-primary hover:bg-on-primary/10 font-semibold',
};

const SIZE_CLASSES: Record<LandingButtonSize, string> = {
  sm: 'px-4.5 py-2.5 text-sm',
  lg: 'px-6.5 py-4 text-base',
};

interface LandingButtonProps {
  variant: LandingButtonVariant;
  size: LandingButtonSize;
  onClick: () => void;
  children: ReactNode;
}

export function LandingButton({ variant, size, onClick, children }: LandingButtonProps) {
  const variantClass = VARIANT_CLASSES[variant];
  const sizeClass = SIZE_CLASSES[size];
  const fullClassName = `${BASE_CLASS} ${variantClass} ${sizeClass}`;

  return (
    <button type="button" onClick={onClick} className={fullClassName}>
      {children}
    </button>
  );
}
