import type { CourseRelations } from '~/frontend/types/diagram';

export function hasPreviousLinks(relations: CourseRelations): boolean {
  const list = Object.values(relations);
  return list.some((relation) => relation.previousCourses.length > 0);
}
