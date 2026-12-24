import type { CurriculumData } from '~/shared/types/extraction';
import type { CourseRelations } from '~/frontend/types/diagram';

function addUnique(list: string[], code: string): void {
  if (!list.includes(code)) {
    list.push(code);
  }
}

// Quan he giua cac mon CO TRONG so do: tien quyet, hoc truoc, song hanh (hai chieu), mon duoc mo khoa.
export function buildCourseRelations(curriculum: CurriculumData): CourseRelations {
  const relations: CourseRelations = {};
  const courses = curriculum.semesters.flatMap((semester) => semester.courses);
  courses.forEach((course) => {
    relations[course.code] = { prerequisites: [], corequisites: [], previousCourses: [], unlocks: [] };
  });
  courses.forEach((course) => {
    const mine = relations[course.code];
    course.prerequisites.forEach((otherCode) => {
      const other = relations[otherCode];
      if (!other || otherCode === course.code) {
        return;
      }
      addUnique(mine.prerequisites, otherCode);
      addUnique(other.unlocks, course.code);
    });
    const previousCourses = course.previousCourses ?? [];
    previousCourses.forEach((otherCode) => {
      const other = relations[otherCode];
      if (!other || otherCode === course.code) {
        return;
      }
      addUnique(mine.previousCourses, otherCode);
      addUnique(other.unlocks, course.code);
    });
    course.corequisites.forEach((otherCode) => {
      const other = relations[otherCode];
      if (!other || otherCode === course.code) {
        return;
      }
      addUnique(mine.corequisites, otherCode);
      addUnique(other.corequisites, course.code);
    });
  });
  return relations;
}
