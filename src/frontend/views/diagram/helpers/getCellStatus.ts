import type { StatusByCode } from '~/frontend/types/progress';
import type { CellStatus } from '~/frontend/types/diagram';

export function getCellStatus(statuses: StatusByCode, code: string): CellStatus {
  const value = statuses[code];
  if (value === 'passed') return 'passed';
  if (value === 'failed') return 'failed';
  return 'none';
}
