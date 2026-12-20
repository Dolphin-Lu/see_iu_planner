import type { CurriculumCourse, ExtractionData } from '~/shared/types/extraction';

export function patchCurriculumCourse(data: ExtractionData, code: string, patch: Partial<CurriculumCourse>): ExtractionData {
  if (!data.curriculum) {
    return data;
  }
  const semesters = data.curriculum.semesters.map((semester) => {
    const courses = semester.courses.map((course) => {
      if (course.code !== code) {
        return course;
      }
      return { ...course, ...patch };
    });
    return { ...semester, courses };
  });
  return { ...data, curriculum: { ...data.curriculum, semesters } };
}
