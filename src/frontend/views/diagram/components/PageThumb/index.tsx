'use client';

import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useLazyPageThumb } from '~/frontend/views/diagram/hooks';

interface PageThumbProps {
  doc: PDFDocumentProxy;
  pageNumber: number;
  isSelected: boolean;
  onToggle: (pageNumber: number) => void;
}

const THUMB_BASE_CLASS = 'relative rounded-cell border-2 bg-surface p-1 text-left transition-colors';

export function PageThumb({ doc, pageNumber, isSelected, onToggle }: PageThumbProps) {
  const thumb = useLazyPageThumb(doc, pageNumber);
  const tone = isSelected ? 'border-accent bg-accent-soft' : 'border-border hover:border-border-strong';
  const badgeTone = isSelected ? 'bg-accent text-on-accent' : 'bg-surface-muted text-text-muted';

  return (
    <button type="button" aria-pressed={isSelected} aria-label={`Trang ${pageNumber}`} onClick={() => onToggle(pageNumber)} className={`${THUMB_BASE_CLASS} ${tone}`}>
      <div ref={thumb.wrapperRef} className="aspect-[3/4] w-full overflow-hidden rounded-cell bg-surface-muted">
        <canvas ref={thumb.canvasRef} className="h-full w-full object-contain" />
      </div>
      <span className={`absolute left-2 top-2 rounded-button px-2 py-0.5 text-xs font-semibold ${badgeTone}`}>{pageNumber}</span>
    </button>
  );
}
