import type { CurriculumData } from '~/shared/types/extraction';

// Các dòng "mã: ghi chú", bỏ dòng trùng.
export function listCourseNotes(curriculum: CurriculumData): string[] {
  const notes = new Set<string>();
  const courses = curriculum.semesters.flatMap((semester) => semester.courses);
  courses.forEach((course) => {
    if (!course.note) {
      return;
    }
    const label = course.code || course.name;
    notes.add(`${label}: ${course.note}`);
  });
  return [...notes];
}
