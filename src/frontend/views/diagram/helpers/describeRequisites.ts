import type { CourseRelation } from '~/frontend/types/diagram';
import { COREQUISITE_PREFIX, PREREQUISITE_PREFIX } from '~/frontend/views/diagram/constants';

// Chữ ghi ngay trong ô: môn cần học trước, và môn song hành không nằm sát bên (nằm sát thì đã có nhãn SH).
export function describeRequisites(relation: CourseRelation | undefined, neighborCodes: string[]): string[] {
  if (!relation) {
    return [];
  }
  const lines: string[] = [];
  if (relation.prerequisites.length > 0) {
    lines.push(`${PREREQUISITE_PREFIX}: ${relation.prerequisites.join(', ')}`);
  }
  const distant = relation.corequisites.filter((code) => !neighborCodes.includes(code));
  if (distant.length > 0) {
    lines.push(`${COREQUISITE_PREFIX}: ${distant.join(', ')}`);
  }
  return lines;
}
