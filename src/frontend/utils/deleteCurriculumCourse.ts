import type { CurriculumSemester, ExtractionData } from '~/shared/types/extraction';

function findCourseCode(semesters: CurriculumSemester[], semesterOrder: number, courseIndex: number): string {
  const semester = semesters.find((item) => item.order === semesterOrder);
  if (!semester) {
    return '';
  }
  const course = semester.courses[courseIndex];
  if (!course) {
    return '';
  }
  return course.code;
}

// Xoa mon theo vi tri (hoc ky + thu tu) va go ma do khoi tien quyet/song hanh cua cac mon khac (tranh tham chieu mo coi).
export function deleteCurriculumCourse(data: ExtractionData, semesterOrder: number, courseIndex: number): ExtractionData {
  if (!data.curriculum) {
    return data;
  }
  const removedCode = findCourseCode(data.curriculum.semesters, semesterOrder, courseIndex);
  const semesters = data.curriculum.semesters.map((semester) => {
    const kept = semester.courses.filter((_course, index) => semester.order !== semesterOrder || index !== courseIndex);
    const cleaned = kept.map((course) => ({
      ...course,
      prerequisites: course.prerequisites.filter((item) => item !== removedCode),
      corequisites: course.corequisites.filter((item) => item !== removedCode),
    }));
    return { ...semester, courses: cleaned };
  });
  const nonEmpty = semesters.filter((semester) => semester.courses.length > 0);
  const ordered = [...nonEmpty].sort((left, right) => left.order - right.order);
  const renumbered = ordered.map((semester, index) => ({ ...semester, order: index + 1 }));
  return { ...data, curriculum: { ...data.curriculum, semesters: renumbered } };
}
