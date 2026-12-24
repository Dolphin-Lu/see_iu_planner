import type { CurriculumCourse, CurriculumData } from '~/shared/types/extraction';
import type { CourseRelation } from '~/frontend/types/diagram';

export interface FocusCourse {
  code: string;
  name: string;
  category: CurriculumCourse['category'];
  // false: môn không có trong sơ đồ, chỉ biết mã nên không bấm được.
  isKnown: boolean;
  // true: chỉ cần học trước, không bắt buộc đậu.
  isPrevious: boolean;
}

export interface FocusGroups {
  needs: FocusCourse[];
  together: FocusCourse[];
  unlocks: FocusCourse[];
}

// Ba nhóm quanh môn đang tìm: phải học trước, học cùng lúc, và học xong thì mở được.
export function describeFocus(curriculum: CurriculumData, course: CurriculumCourse, relation: CourseRelation): FocusGroups {
  const courses = curriculum.semesters.flatMap((semester) => semester.courses);
  const build = (codes: string[]): FocusCourse[] => {
    const unique = [...new Set(codes)];
    return unique.map((code) => {
      const found = courses.find((item) => item.code === code);
      const isPrevious = relation.previousCourses.includes(code);
      return { code, name: found?.name ?? '', category: found?.category ?? 'other', isKnown: found !== undefined, isPrevious };
    });
  };
  const needs = build([...relation.prerequisites, ...course.prerequisites, ...relation.previousCourses]);
  const together = build([...relation.corequisites, ...course.corequisites]);
  const unlocks = build(relation.unlocks);
  return { needs, together, unlocks };
}
