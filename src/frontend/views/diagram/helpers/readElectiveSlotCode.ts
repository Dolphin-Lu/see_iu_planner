import type { CurriculumCourse } from '~/shared/types/extraction';
import { GENERAL_SLOT_CODE } from '~/frontend/constants';
import { MAJOR_SLOT_PREFIX } from '~/frontend/views/diagram/constants';

const SLOT_NUMBER_PATTERN = /Elective Course 0?(\d+)$/;

// Đổi ô "AC Elective Course 02" của sơ đồ thành mã ô "EEAC-E2" mà dashboard đang dùng. Trả null nếu không phải ô tự chọn.
export function readElectiveSlotCode(course: CurriculumCourse, major: string): string | null {
  if (!course.isElectiveSlot) {
    return null;
  }
  if (course.name === 'General Elective') {
    return GENERAL_SLOT_CODE;
  }
  const prefix = MAJOR_SLOT_PREFIX[major];
  const match = course.name.match(SLOT_NUMBER_PATTERN);
  if (!prefix || !match) {
    return null;
  }
  return `${prefix}${match[1]}`;
}
