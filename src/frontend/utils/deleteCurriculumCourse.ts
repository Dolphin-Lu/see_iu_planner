import type { ExtractionData } from '~/shared/types/extraction';

// Xoa mon va go ma do khoi tien quyet/song hanh cua cac mon khac (tranh tham chieu mo coi).
export function deleteCurriculumCourse(data: ExtractionData, code: string): ExtractionData {
  if (!data.curriculum) {
    return data;
  }
  const semesters = data.curriculum.semesters.map((semester) => {
    const kept = semester.courses.filter((course) => course.code !== code);
    const cleaned = kept.map((course) => ({
      ...course,
      prerequisites: course.prerequisites.filter((item) => item !== code),
      corequisites: course.corequisites.filter((item) => item !== code),
    }));
    return { ...semester, courses: cleaned };
  });
  return { ...data, curriculum: { ...data.curriculum, semesters } };
}
