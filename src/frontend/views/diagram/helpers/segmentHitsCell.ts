import type { CellRect, Segment } from '~/frontend/types/diagram';

// Doan thang ngang/doc co cat vao phan ben trong cua o (da nong them padding) hay khong.
export function segmentHitsCell(segment: Segment, cell: CellRect, padding: number): boolean {
  const segmentMinX = Math.min(segment.ax, segment.bx);
  const segmentMaxX = Math.max(segment.ax, segment.bx);
  const segmentMinY = Math.min(segment.ay, segment.by);
  const segmentMaxY = Math.max(segment.ay, segment.by);
  const cellLeft = cell.left - padding;
  const cellRight = cell.left + cell.width + padding;
  const cellTop = cell.top - padding;
  const cellBottom = cell.top + cell.height + padding;
  const overlapsX = segmentMaxX > cellLeft && segmentMinX < cellRight;
  const overlapsY = segmentMaxY > cellTop && segmentMinY < cellBottom;
  return overlapsX && overlapsY;
}
