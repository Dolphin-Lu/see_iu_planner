import type { CurriculumCourse } from '~/shared/types/extraction';
import { isValidCourseCode } from './isValidCourseCode';

// Số môn có mã CÓ chữ/số nhưng sai luật. Mã trống và ô tự chọn là hợp lệ nên không đếm.
export function countInvalidCourseCodes(courses: CurriculumCourse[]): number {
  const invalid = courses.filter((course) => course.code !== '' && !course.isElectiveSlot && !isValidCourseCode(course.code));
  return invalid.length;
}
