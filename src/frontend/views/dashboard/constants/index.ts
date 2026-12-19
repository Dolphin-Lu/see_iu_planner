import type { CourseStatusFilter } from '~/frontend/types/course';

export interface FilterOption {
  value: CourseStatusFilter;
  label: string;
  idleClass: string;
}

export const FILTER_OPTIONS: FilterOption[] = [
  { value: 'all', label: 'Tất cả', idleClass: 'bg-surface-muted text-text-muted hover:bg-border' },
  { value: 'passed', label: 'Đã đậu', idleClass: 'bg-surface-muted text-text-muted hover:bg-success-soft hover:text-success' },
  { value: 'failed', label: 'Bị rớt', idleClass: 'bg-surface-muted text-text-muted hover:bg-danger-soft hover:text-danger' },
  { value: 'eligible', label: 'Đủ ĐK học', idleClass: 'bg-surface-muted text-text-muted hover:bg-info-soft hover:text-info' },
  { value: 'locked', label: 'Chưa đủ ĐK', idleClass: 'bg-surface-muted text-text-muted hover:bg-border' },
];

// Bản cũ: sau lần bấm lọc đầu tiên, mọi nút chưa chọn mất màu hover riêng.
export const GENERIC_IDLE_CLASS = 'bg-surface-muted text-text-muted hover:bg-border';

export const COURSE_MODAL_PANEL_CLASS = 'bg-surface rounded-card max-w-lg w-full shadow-modal border border-border overflow-hidden';

export const MODAL_PREREQ_CHIP_CLASSES: Record<string, string> = {
  passed: 'bg-success-soft text-success',
  failed: 'bg-warning-soft text-warning',
  none: 'bg-muted-soft text-muted',
};

export const MODAL_PREREQ_SUFFIXES: Record<string, string> = {
  passed: ' (Đậu)',
  failed: ' (Đã học - Rớt)',
  none: ' (Chưa học)',
};

export const MODAL_TOGGLE_BASE = 'modal-status-btn px-3 py-1.5 rounded-button text-xs font-semibold transition';

export const MODAL_TOGGLE_ACTIVE_CLASSES: Record<string, string> = {
  passed: 'bg-success text-on-primary shadow-sm',
  failed: 'bg-danger text-on-primary shadow-sm',
  none: 'bg-primary text-on-primary shadow-sm',
};

export const MODAL_TOGGLE_BUTTONS: { target: string; label: string }[] = [
  { target: 'none', label: 'Chưa học' },
  { target: 'passed', label: 'Đã đậu' },
  { target: 'failed', label: 'Bị rớt' },
];
