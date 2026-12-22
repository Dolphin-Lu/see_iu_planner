import type { CurriculumSemester } from '~/shared/types/extraction';

// Học kỳ luôn hiện theo order tăng dần (Năm 1 HK1 → ... → năm cuối), dù máy chủ trả về thứ tự nào.
export function sortSemestersByOrder(semesters: CurriculumSemester[]): CurriculumSemester[] {
  const copy = [...semesters];
  copy.sort((left, right) => left.order - right.order);
  return copy;
}
