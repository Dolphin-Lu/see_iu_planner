'use client';

import type { PointerEvent } from 'react';
import { IMAGE_PRIVACY_NOTE } from '~/frontend/views/timetable/constants';
import { pointFromClient } from '~/frontend/views/timetable/helpers';
import type { RedactRect } from '~/frontend/types/timetable';
import type { UseImageRedactionResult } from '~/frontend/views/timetable/hooks';

interface ImageRedactPanelProps {
  image: UseImageRedactionResult;
  isDisabled: boolean;
  uploadErrorText: string | null;
  isUnknown: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}

const BUTTON_CLASS = 'h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition disabled:opacity-50';

function buildRectStyle(rect: RedactRect) {
  return {
    left: `${rect.x * 100}%`,
    top: `${rect.y * 100}%`,
    width: `${rect.width * 100}%`,
    height: `${rect.height * 100}%`,
  };
}

// Xem trước ảnh + kéo chuột/ngón tay vẽ vùng che họ tên/MSSV; chưa gửi gì cho tới khi bấm Đọc thông tin.
export function ImageRedactPanel({ image, isDisabled, uploadErrorText, isUnknown, onSubmit, onCancel }: ImageRedactPanelProps) {
  const errorText = image.errorText ?? uploadErrorText;
  const hasRects = image.rects.length > 0;
  const isBusy = image.isPreparing || isDisabled;

  const handleDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const bounds = event.currentTarget.getBoundingClientRect();
    image.startDraw(pointFromClient(event.clientX, event.clientY, bounds));
  };

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    image.moveDraw(pointFromClient(event.clientX, event.clientY, bounds));
  };

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-bold text-text">Che thông tin cá nhân</h2>
        <p className="text-sm text-text-muted">Kéo chuột (hoặc ngón tay) trên ảnh để tô đen vùng có họ tên, MSSV. Vùng che được áp thẳng vào điểm ảnh trước khi gửi.</p>
      </div>
      {image.previewUrl && (
        <div className="overflow-auto rounded-card border border-border bg-surface-muted p-2 max-h-[70vh]">
          <div className="relative inline-block max-w-full touch-none select-none" onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={image.endDraw} onPointerCancel={image.endDraw}>
            <img src={image.previewUrl} alt="Ảnh đăng ký môn học đang chờ che thông tin" draggable={false} className="block max-w-full h-auto" />
            {image.rects.map((rect, index) => (
              <div key={index} className="absolute bg-redact" style={buildRectStyle(rect)}></div>
            ))}
            {image.draftRect && <div className="absolute bg-redact opacity-60" style={buildRectStyle(image.draftRect)}></div>}
          </div>
        </div>
      )}
      <p className="text-xs text-text-muted">Đã che {image.rects.length} vùng. {IMAGE_PRIVACY_NOTE}</p>
      {errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {errorText}
        </p>
      )}
      {isUnknown && (
        <p role="alert" className="rounded-cell border border-warning bg-warning-soft text-warning text-sm px-3 py-2">
          Không nhận ra thông tin đăng ký học phần trong ảnh. Hãy thử ảnh rõ nét hơn.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={isBusy} onClick={onSubmit} className="h-10 px-4 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold transition disabled:opacity-50">
          {image.isPreparing ? 'Đang xử lý ảnh…' : 'Đọc thông tin'}
        </button>
        <button type="button" disabled={!hasRects} onClick={image.undo} className={BUTTON_CLASS}>
          Hoàn tác
        </button>
        <button type="button" disabled={!hasRects} onClick={image.clearRects} className={BUTTON_CLASS}>
          Xóa hết che
        </button>
        <button type="button" onClick={onCancel} className={BUTTON_CLASS}>
          Bỏ ảnh này
        </button>
      </div>
    </section>
  );
}
