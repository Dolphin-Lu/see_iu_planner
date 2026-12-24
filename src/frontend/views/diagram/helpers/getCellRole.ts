import type { CellRole, CourseRelations } from '~/frontend/types/diagram';

function findRole(relations: CourseRelations, activeCode: string | null, code: string): CellRole {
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
  if (active.previousCourses.includes(code)) {
    return 'previous';
  }
  if (active.corequisites.includes(code)) {
    return 'corequisite';
  }
  if (active.unlocks.includes(code)) {
    return 'unlock';
  }
  return 'dimmed';
}

// Khi đang tìm một môn (focusCode) mà chưa rê chuột: tô môn đó và môn liên quan, các môn còn lại giữ rõ chứ không làm mờ.
export function getCellRole(relations: CourseRelations, activeCode: string | null, focusCode: string | null, code: string): CellRole {
  if (activeCode || !focusCode) {
    return findRole(relations, activeCode, code);
  }
  const role = findRole(relations, focusCode, code);
  return role === 'dimmed' ? 'idle' : role;
}
