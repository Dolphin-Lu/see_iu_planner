import type { ExtractionData } from '~/shared/types/extraction';
import { isSlotInGrid } from '~/shared/utils/timetableRules';
import { countInvalidCourseCodes } from './countInvalidCourseCodes';
import { isValidCourseCode } from './isValidCourseCode';

function describeTimetableBlocker(data: ExtractionData): string | null {
  const sessions = data.timetable?.sessions ?? [];
  const unplacedCount = data.timetable?.unplaced?.length ?? 0;
  if (sessions.length === 0 && unplacedCount === 0) {
    return 'Chưa có buổi học nào. Bấm "Thêm buổi học" để nhập, rồi mới thêm vào lịch được.';
  }
  // Buổi nằm ngoài lưới sẽ vào khay "Chưa xếp được", chưa cần mã môn lúc này.
  const placeable = sessions.filter((session) => isSlotInGrid(session));
  const missing = placeable.filter((session) => !isValidCourseCode(session.courseCode)).length;
  if (missing > 0) {
    return `Còn ${missing} buổi chưa có mã môn hợp lệ (ô tô đỏ). Hãy nhập mã môn (ví dụ EE101) hoặc xóa buổi đó.`;
  }
  return null;
}

function describeCurriculumBlocker(data: ExtractionData): string | null {
  const semesters = data.curriculum?.semesters ?? [];
  const courseCount = semesters.reduce((total, semester) => total + semester.courses.length, 0);
  if (courseCount === 0) {
    return 'Chưa có môn nào để xác nhận. Hãy tải lại file khác.';
  }
  const allCourses = semesters.flatMap((semester) => semester.courses);
  const missing = countInvalidCourseCodes(allCourses);
  if (missing > 0) {
    return `Còn ${missing} môn chưa có mã hợp lệ (ô tô đỏ). Hãy nhập mã môn (ví dụ EE101) hoặc xóa môn đó.`;
  }
  return null;
}

// Lý do nút Xác nhận bị khóa; null nghĩa là xác nhận được.
export function getReviewBlocker(data: ExtractionData): string | null {
  if (data.kind === 'timetable') {
    return describeTimetableBlocker(data);
  }
  if (data.kind === 'curriculum') {
    return describeCurriculumBlocker(data);
  }
  return null;
}
