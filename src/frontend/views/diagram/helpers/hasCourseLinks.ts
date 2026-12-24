import type { CourseRelations } from '~/frontend/types/diagram';

export function hasCourseLinks(relations: CourseRelations): boolean {
  const list = Object.values(relations);
  return list.some((relation) => {
    const linked = [...relation.prerequisites, ...relation.previousCourses, ...relation.corequisites];
    return linked.length > 0;
  });
}
