'use client';

import { useToastState } from './useToast';

export function Toast() {
  const toast = useToastState();
  const hiddenClass = toast.isVisible ? '' : 'hidden ';
  const className = `${hiddenClass}fixed bottom-5 right-5 z-50 bg-primary text-on-primary text-xs font-medium px-4 py-3 rounded-xl shadow-xl border border-on-primary/10`;
  return (
    <div id="toast" className={className}>
      {toast.message}
    </div>
  );
}
