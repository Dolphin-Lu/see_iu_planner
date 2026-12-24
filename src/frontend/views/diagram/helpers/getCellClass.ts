import type { CourseCategory } from '~/shared/types/extraction';
import type { CellRole, CellStatus } from '~/frontend/types/diagram';
import { CATEGORY_CELL_CLASS, STATUS_CELL_CLASS } from '~/frontend/views/diagram/constants';

const BASE_CLASS = 'diagram-cell relative z-10 w-full flex items-center gap-2 text-left rounded-full border-2 p-1.5 pr-4 text-text';

const ROLE_CLASS: Record<CellRole, string> = {
  idle: '',
  active: 'border-dashed border-danger!',
  prerequisite: 'border-dashed border-info!',
  previous: 'border-dotted border-info!',
  corequisite: 'border-dashed border-corequisite!',
  unlock: 'opacity-(--diagram-unlock-opacity)',
  dimmed: 'opacity-(--diagram-dim-opacity)',
};

// Môn đã có trạng thái đậu/rớt thì dùng màu trạng thái thay cho màu nhóm.
export function getCellClass(category: CourseCategory, role: CellRole, status: CellStatus): string {
  const hasStatus = status !== 'none';
  const fillClass = hasStatus ? STATUS_CELL_CLASS[status] : CATEGORY_CELL_CLASS[category];
  const roleClass = ROLE_CLASS[role];
  return `${BASE_CLASS} ${fillClass} ${roleClass}`;
}
