'use client';

import type { MouseEvent, ReactNode } from 'react';

interface ModalProps {
  id: string;
  isOpen: boolean;
  panelClassName: string;
  onBackdropClick?: () => void;
  children: ReactNode;
}

export function Modal({ id, isOpen, panelClassName, onBackdropClick, children }: ModalProps) {
  const hiddenClass = isOpen ? '' : 'hidden ';
  const className = `${hiddenClass}fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4`;

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!onBackdropClick) return;
    if (event.target !== event.currentTarget) return;
    onBackdropClick();
  };

  return (
    <div id={id} className={className} onClick={handleClick}>
      <div className={panelClassName}>{children}</div>
    </div>
  );
}
