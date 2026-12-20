import type { CellRect, Segment } from '~/frontend/types/diagram';
import { CELL_HIT_PADDING, OVERLAP_PENALTY } from '~/frontend/views/diagram/constants';
import { segmentHitsCell } from './segmentHitsCell';
import { segmentOverlapsUsed } from './segmentOverlapsUsed';

// Chi phi them cua mot buoc di tren luoi; null nghia la buoc nay cat vao mot o (bi cam).
export function scoreRouteStep(segment: Segment, blockers: CellRect[], used: Segment[]): number | null {
  const length = Math.abs(segment.bx - segment.ax) + Math.abs(segment.by - segment.ay);
  const hitsCell = blockers.some((cell) => segmentHitsCell(segment, cell, CELL_HIT_PADDING));
  if (hitsCell) {
    return null;
  }
  if (segmentOverlapsUsed(segment, used)) {
    return length + OVERLAP_PENALTY;
  }
  return length;
}
