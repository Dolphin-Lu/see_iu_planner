import type { CurriculumCourse } from '~/shared/types/extraction';
import type { ElectiveCourse } from '~/frontend/types/diagram';

export function toDiagramCourse(elective: ElectiveCourse): CurriculumCourse {
  return {
    code: elective.code,
    name: elective.name,
    credits: elective.credits,
    prerequisites: elective.prerequisites,
    corequisites: elective.corequisites,
    category: 'elective',
    electiveGroup: null,
    note: elective.note,
  };
}
