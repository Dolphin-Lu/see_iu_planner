'use client';

import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

const OBSERVER_OPTIONS: IntersectionObserverInit = { threshold: 0.1 };

export function useInViewOnce<T extends Element>(): [RefObject<T | null>, boolean] {
  const elementRef = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      if (!entry.isIntersecting) return;
      setIsInView(true);
      observer.disconnect();
    }, OBSERVER_OPTIONS);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [elementRef, isInView];
}
