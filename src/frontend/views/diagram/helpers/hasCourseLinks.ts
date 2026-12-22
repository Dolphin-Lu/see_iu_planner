import type { CourseRelations } from '~/frontend/types/diagram';

export function hasCourseLinks(relations: CourseRelations): boolean {
  const list = Object.values(relations);
  return list.some((relation) => relation.prerequisites.length > 0 || relation.corequisites.length > 0);
}
