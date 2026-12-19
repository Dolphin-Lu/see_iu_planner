import type { CourseStatus } from '~/frontend/types/course';

interface StatusStyle {
  borderClass: string;
  badgeClass: string;
  badgeText: string;
}

export const STATUS_STYLES: Record<CourseStatus, StatusStyle> = {
  passed: {
    borderClass: 'border-success-border bg-success-soft/50',
    badgeClass: 'bg-success-soft text-success',
    badgeText: 'Đã đậu',
  },
  failed: {
    borderClass: 'border-danger-border bg-danger-soft/60',
    badgeClass: 'bg-danger-soft text-danger',
    badgeText: 'Bị rớt – Học lại',
  },
  eligible: {
    borderClass: 'border-info-border bg-info-soft/40',
    badgeClass: 'bg-info-soft text-info',
    badgeText: 'Đủ ĐK học',
  },
  locked: {
    borderClass: 'border-muted-border bg-muted-soft/70 opacity-95',
    badgeClass: 'bg-muted-soft text-muted',
    badgeText: 'Chưa đủ ĐK',
  },
};

export const PREREQ_CHIP_CLASSES: Record<string, string> = {
  passed: 'bg-success-soft text-success',
  failed: 'bg-warning-soft text-warning font-semibold',
  none: 'bg-muted-soft text-muted',
};
