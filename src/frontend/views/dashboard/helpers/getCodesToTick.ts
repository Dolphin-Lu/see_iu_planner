import { flattenSemesters } from '~/frontend/utils';
import type { Semester } from '~/frontend/types/course';
import { readSemesterYear } from './readSemesterYear';

export interface CodesToTick {
  codes: string[];
  failedCount: number;
  emptySlotCount: number;
}

// Gom các môn từ Năm 1 tới năm đang xem. Môn đã đánh dấu Rớt và ô tự chọn chưa chọn môn thì để nguyên.
export function getCodesToTick(semesters: Semester[], major: string, selections: Record<string, string>, statuses: Record<string, string>, year: number): CodesToTick {
  const wanted = semesters.filter((semester) => readSemesterYear(semester.semester) <= year);
  const courses = flattenSemesters(wanted, major, selections);
  const result: CodesToTick = { codes: [], failedCount: 0, emptySlotCount: 0 };
  courses.forEach((course) => {
    const isEmptySlot = course.isSlot && course.code === course.slotCode;
    if (isEmptySlot) {
      result.emptySlotCount += 1;
      return;
    }
    if (statuses[course.code] === 'failed') {
      result.failedCount += 1;
      return;
    }
    result.codes.push(course.code);
  });
  return result;
}
