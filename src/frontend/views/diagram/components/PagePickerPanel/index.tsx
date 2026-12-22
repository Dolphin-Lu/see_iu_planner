'use client';

import type { KeyboardEvent } from 'react';
import type { UsePdfPagePickerResult } from '~/frontend/views/diagram/hooks';
import { PICK_MAX_PAGES } from '~/frontend/views/diagram/constants';
import { PageThumb } from '~/frontend/views/diagram/components/PageThumb';

interface PagePickerPanelProps {
  picker: UsePdfPagePickerResult;
}

const BUTTON_CLASS = 'h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition disabled:opacity-50';
const PRIMARY_BUTTON_CLASS = 'h-10 px-4 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold transition disabled:opacity-50';

function describeSelection(hasSelection: boolean, selectedText: string): string {
  if (!hasSelection) {
    return '';
  }
  return `: ${selectedText}`;
}

export function PagePickerPanel({ picker }: PagePickerPanelProps) {
  if (picker.phase === 'opening') {
    return (
      <section className="rounded-card border border-border bg-surface p-6 space-y-4 shadow-card" aria-live="polite">
        <p className="font-semibold text-text">Đang mở file… {picker.fileName}</p>
        <div className="h-2 rounded-full bg-surface-muted overflow-hidden" role="progressbar" aria-label="Đang mở file">
          <div className="diagram-progress-bar h-2 w-1/3 rounded-full bg-accent"></div>
        </div>
        <button type="button" onClick={picker.cancel} className={BUTTON_CLASS}>
          Hủy
        </button>
      </section>
    );
  }

  if (picker.phase === 'scanning') {
    const done = picker.progress?.done ?? 0;
    const total = picker.progress?.total ?? picker.pageCount;
    const percent = Math.round((done / Math.max(total, 1)) * 100);
    return (
      <section className="rounded-card border border-border bg-surface p-6 space-y-4 shadow-card" aria-live="polite">
        <p className="font-semibold text-text">
          Đang tìm trang sơ đồ… {done}/{total} trang
        </p>
        <p className="text-sm text-text-muted">Mọi thao tác chạy trên máy bạn, chưa gửi gì lên máy chủ.</p>
        <div className="h-2 rounded-full bg-surface-muted overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Tiến trình tìm trang sơ đồ">
          <div className="h-2 rounded-full bg-accent transition-[width]" style={{ width: `${percent}%` }}></div>
        </div>
        <button type="button" onClick={picker.cancel} className={BUTTON_CLASS}>
          Hủy
        </button>
      </section>
    );
  }

  if (picker.phase === 'building' && picker.progress) {
    const progress = picker.progress;
    const percent = Math.round((progress.done / progress.total) * 100);
    const isTextMode = progress.mode === 'text';
    const titleText = isTextMode ? `Đang lấy chữ từ ${progress.done}/${progress.total} trang` : `Đang chuẩn bị các trang đã chọn… ${progress.done}/${progress.total} trang`;
    const detailText = isTextMode ? 'Mọi thao tác chạy trên máy bạn, chưa gửi gì lên máy chủ.' : `Lần thử ${progress.attempt}/${progress.attemptCount}. Mọi thao tác chạy trên máy bạn, chưa gửi gì lên máy chủ.`;
    return (
      <section className="rounded-card border border-border bg-surface p-6 space-y-4 shadow-card" aria-live="polite">
        <p className="font-semibold text-text">{titleText}</p>
        <p className="text-sm text-text-muted">{detailText}</p>
        <div className="h-2 rounded-full bg-surface-muted overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Tiến trình chuẩn bị trang">
          <div className="h-2 rounded-full bg-accent transition-[width]" style={{ width: `${percent}%` }}></div>
        </div>
        <button type="button" onClick={picker.cancel} className={BUTTON_CLASS}>
          Hủy
        </button>
      </section>
    );
  }

  const doc = picker.doc;
  if (!doc) {
    return null;
  }

  const isFirstWindow = picker.windowStart <= 1;
  const isLastWindow = picker.windowEnd >= picker.pageCount;
  const selectedText = picker.selected.join(', ');
  const hasSelection = picker.selected.length > 0;
  const selectedSuffix = describeSelection(hasSelection, selectedText);

  const jumpOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      picker.submitJump();
    }
  };

  return (
    <section className="rounded-card border border-border bg-surface p-4 sm:p-6 space-y-4 shadow-card">
      <div className="space-y-1">
        <p className="font-semibold text-text">Chọn trang sơ đồ của ngành bạn</p>
        <p className="text-sm text-text-muted">
          {picker.fileName} có {picker.pageCount} trang. Tích chọn tối đa {PICK_MAX_PAGES} trang, chỉ các trang đó mới được gửi đi. Chưa gửi gì lên máy chủ cho tới khi bạn bấm nút bên dưới.
        </p>
      </div>
      {picker.noticeText && <p className="rounded-cell border border-border bg-surface-muted text-text text-sm px-3 py-2">{picker.noticeText}</p>}
      {!picker.isFocused && (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="pagePickerJump" className="text-sm text-text-muted">
            Nhảy tới trang
          </label>
          <input
            id="pagePickerJump"
            type="number"
            min={1}
            max={picker.pageCount}
            value={picker.jumpText}
            onChange={(event) => picker.setJumpText(event.target.value)}
            onKeyDown={jumpOnEnter}
            className="h-10 w-24 px-3 text-sm rounded-cell border border-border-strong focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <button type="button" onClick={picker.submitJump} className={BUTTON_CLASS}>
            Đi
          </button>
          <span className="ml-auto text-sm text-text-muted">
            Trang {picker.windowStart}–{picker.windowEnd} / {picker.pageCount}
          </span>
          <button type="button" onClick={picker.prevWindow} disabled={isFirstWindow} className={BUTTON_CLASS}>
            Trước
          </button>
          <button type="button" onClick={picker.nextWindow} disabled={isLastWindow} className={BUTTON_CLASS}>
            Sau
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {picker.visiblePages.map((pageNumber) => (
          <PageThumb key={pageNumber} doc={doc} pageNumber={pageNumber} isSelected={picker.selected.includes(pageNumber)} onToggle={picker.toggle} />
        ))}
      </div>
      <p className="text-sm text-text">
        Đã chọn {picker.selected.length}/{PICK_MAX_PAGES} trang{selectedSuffix}
      </p>
      {picker.errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {picker.errorText}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={picker.confirm} disabled={!hasSelection} className={PRIMARY_BUTTON_CLASS}>
          Dùng các trang đã chọn
        </button>
        {picker.isFocused && (
          <button type="button" onClick={picker.showAllPages} className={BUTTON_CLASS}>
            Xem tất cả trang
          </button>
        )}
        <button type="button" onClick={picker.cancel} className={BUTTON_CLASS}>
          Hủy
        </button>
      </div>
    </section>
  );
}
