import type { CourseStatusFilter } from '~/frontend/types/course';

export interface FilterOption {
  value: CourseStatusFilter;
  label: string;
  // Chấm cùng màu với vòng tròn đầu mỗi môn, để nhìn là hiểu màu nào nghĩa gì.
  dotClass: string;
}

export const FILTER_OPTIONS: FilterOption[] = [
  { value: 'all', label: 'Tất cả', dotClass: '' },
  { value: 'eligible', label: 'Đủ ĐK học', dotClass: 'bg-info' },
  { value: 'locked', label: 'Chưa đủ ĐK', dotClass: 'bg-border-strong' },
  { value: 'passed', label: 'Đã đậu', dotClass: 'bg-success' },
  { value: 'failed', label: 'Bị rớt', dotClass: 'bg-danger' },
];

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
