import type { UnplacedSession } from '~/shared/types/extraction';
import { isSlotInGrid } from '~/shared/utils/timetableRules';
import { isValidCourseCode } from '~/frontend/utils';

// Ly do chua dua duoc vao luoi; null nghia la du dieu kien.
export function getUnplacedBlocker(item: UnplacedSession): string | null {
  if (!isValidCourseCode(item.courseCode)) {
    return 'Nhập mã môn hợp lệ (ví dụ EE101).';
  }
  if (item.dayOfWeek === null || item.startPeriod === null || item.periodCount === null) {
    return 'Chọn thứ, tiết bắt đầu và số tiết.';
  }
  const slot = { dayOfWeek: item.dayOfWeek, startPeriod: item.startPeriod, periodCount: item.periodCount };
  if (!isSlotInGrid(slot)) {
    return 'Tiết phải nằm trong khung 1–12.';
  }
  return null;
}
