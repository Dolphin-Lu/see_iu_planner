import type { CurriculumCourse, CurriculumData } from '~/shared/types/extraction';
import { SEARCH_MAX_RESULTS } from '~/frontend/views/diagram/constants';

function normalizeText(text: string): string {
  const plain = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return plain.replace(/đ/gi, 'd').toLowerCase().trim();
}

function matchesQuery(course: CurriculumCourse, query: string): boolean {
  const compactQuery = query.replace(/\s/g, '');
  const code = normalizeText(course.code);
  if (code.includes(compactQuery)) {
    return true;
  }
  const name = normalizeText(course.name);
  const words = query.split(/\s+/);
  return words.every((word) => name.includes(word));
}

// Tìm theo mã (gõ thiếu đuôi IU hay có khoảng trắng đều được) hoặc theo các từ trong tên môn.
export function searchCourses(curriculum: CurriculumData, rawQuery: string): CurriculumCourse[] {
  const query = normalizeText(rawQuery);
  if (query === '') {
    return [];
  }
  const courses = curriculum.semesters.flatMap((semester) => semester.courses);
  const searchable = courses.filter((course) => course.code !== '' && !course.isElectiveSlot);
  const matched = searchable.filter((course) => matchesQuery(course, query));
  return matched.slice(0, SEARCH_MAX_RESULTS);
}
