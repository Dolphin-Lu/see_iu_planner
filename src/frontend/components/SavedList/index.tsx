'use client';

import { formatDateTimeVi } from '~/frontend/utils';
import { KIND_LABELS } from '~/frontend/constants';
import type { UseSavedExtractionsResult } from '~/frontend/hooks';

interface SavedListProps {
  saved: UseSavedExtractionsResult;
  replaceNote: string;
  onOpen: (id: string) => void;
}

export function SavedList({ saved, replaceNote, onOpen }: SavedListProps) {
  const latest = saved.latest;
  const isAsking = latest !== null && saved.pendingDeleteId === latest.id;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-text">Bản đã lưu</h2>
      {saved.errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {saved.errorText}
        </p>
      )}
      {saved.isLoading && <p className="text-sm text-text-muted">Đang tải…</p>}
      {!saved.isLoading && !latest && <p className="text-sm text-text-muted">Chưa có bản nào được xác nhận.</p>}
      {latest && (
        <div className="rounded-card border-2 border-primary bg-surface p-4 flex flex-wrap items-center justify-between gap-3 shadow-card">
          <div className="min-w-0">
            <p className="text-base font-semibold text-text">{KIND_LABELS[latest.kind]}</p>
            <p className="text-xs text-text-muted">
              Tạo {formatDateTimeVi(latest.createdAt)} • Cập nhật {formatDateTimeVi(latest.updatedAt)}
            </p>
          </div>
          {!isAsking && (
            <div className="flex gap-2">
              <button type="button" onClick={() => onOpen(latest.id)} className="h-10 px-3 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold transition">
                Xem
              </button>
              <button type="button" onClick={() => saved.askDelete(latest.id)} className="h-10 px-3 rounded-button border border-danger-border text-danger text-xs font-semibold hover:bg-danger-soft transition">
                Xóa
              </button>
            </div>
          )}
          {isAsking && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-text">Xóa bản này?</span>
              <button type="button" onClick={saved.confirmDelete} className="h-10 px-3 rounded-button bg-danger text-on-primary text-xs font-semibold transition">
                Xóa luôn
              </button>
              <button type="button" onClick={saved.cancelDelete} className="h-10 px-3 rounded-button border border-border-strong text-xs font-semibold text-text hover:bg-surface-muted transition">
                Hủy
              </button>
            </div>
          )}
        </div>
      )}
      {latest && <p className="text-xs text-text-muted">{replaceNote}</p>}
    </section>
  );
}
