import type { CurriculumCourse, ExtractionData } from '~/shared/types/extraction';

// Sửa một môn theo vị trí (học kỳ + thứ tự trong học kỳ), vì môn chưa có mã thì không phân biệt được bằng mã.
export function patchCurriculumCourse(data: ExtractionData, semesterOrder: number, courseIndex: number, patch: Partial<CurriculumCourse>): ExtractionData {
  if (!data.curriculum) {
    return data;
  }
  const semesters = data.curriculum.semesters.map((semester) => {
    if (semester.order !== semesterOrder) {
      return semester;
    }
    const courses = semester.courses.map((course, index) => {
      if (index !== courseIndex) {
        return course;
      }
      return { ...course, ...patch };
    });
    return { ...semester, courses };
  });
  return { ...data, curriculum: { ...data.curriculum, semesters } };
}
