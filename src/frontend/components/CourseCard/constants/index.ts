import type { IconName } from '~/frontend/constants';
import type { CourseStatus } from '~/frontend/types/course';

interface StatusStyle {
  badgeClass: string;
  badgeText: string;
  // null: dùng hình theo mảng môn.
  iconName: IconName | null;
}

export const STATUS_STYLES: Record<CourseStatus, StatusStyle> = {
  passed: { badgeClass: 'bg-success text-on-primary', badgeText: 'Đã đậu', iconName: 'check' },
  failed: { badgeClass: 'bg-danger text-on-primary', badgeText: 'Bị rớt, cần học lại', iconName: 'cross' },
  eligible: { badgeClass: 'bg-info-soft text-info', badgeText: 'Đủ ĐK học', iconName: null },
  locked: { badgeClass: 'bg-surface-muted text-text-muted', badgeText: 'Chưa đủ ĐK', iconName: 'lock' },
};

export const PREREQ_CHIP_CLASSES: Record<string, string> = {
  passed: 'bg-success-soft text-success',
  failed: 'bg-warning-soft text-warning font-semibold',
  none: 'bg-muted-soft text-muted',
};
