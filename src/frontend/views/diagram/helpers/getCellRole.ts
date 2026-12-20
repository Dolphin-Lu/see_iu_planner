import type { CellRole, CourseRelations } from '~/frontend/types/diagram';

export function getCellRole(relations: CourseRelations, activeCode: string | null, code: string): CellRole {
  if (!activeCode) {
    return 'idle';
  }
  if (code === activeCode) {
    return 'active';
  }
  const active = relations[activeCode];
  if (!active) {
    return 'idle';
  }
  if (active.prerequisites.includes(code)) {
    return 'prerequisite';
  }
  if (active.corequisites.includes(code)) {
    return 'corequisite';
  }
  if (active.unlocks.includes(code)) {
    return 'unlock';
  }
  return 'dimmed';
}
