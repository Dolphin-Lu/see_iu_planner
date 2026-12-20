import type { CellRect, RoutingLayout } from '~/frontend/types/diagram';

// Cot chua o nay (cot co tam gan tam o nhat).
export function findColumnIndex(layout: RoutingLayout, cell: CellRect): number {
  const cellCenter = cell.left + cell.width / 2;
  let bestIndex = 0;
  let bestDistance = Infinity;
  layout.columns.forEach((column, index) => {
    const columnCenter = (column.left + column.right) / 2;
    const distance = Math.abs(columnCenter - cellCenter);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });
  return bestIndex;
}
