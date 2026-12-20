'use client';

import type { ReactNode } from 'react';
import { useInViewOnce } from '~/frontend/hooks';

interface RevealProps {
  children: ReactNode;
  className?: string;
}

export function Reveal({ children, className = '' }: RevealProps) {
  const [elementRef, isInView] = useInViewOnce<HTMLDivElement>();
  const stateClassName = isInView ? 'reveal reveal-visible' : 'reveal';
  const fullClassName = `${stateClassName} ${className}`;

  return (
    <div ref={elementRef} className={fullClassName}>
      {children}
    </div>
  );
}
