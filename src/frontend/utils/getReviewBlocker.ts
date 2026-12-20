import type { ExtractionData } from '~/shared/types/extraction';
import { isValidCourseCode } from './isValidCourseCode';

function describeTimetableBlocker(data: ExtractionData): string | null {
  const sessions = data.timetable?.sessions ?? [];
  if (sessions.length === 0) {
    return 'Chưa có buổi học nào. Bấm "Thêm buổi học" để nhập, rồi mới xác nhận được.';
  }
  const missing = sessions.filter((session) => !isValidCourseCode(session.courseCode)).length;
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
