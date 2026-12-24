import type { CellRect, LinkGeometry, RoutingLayout, Segment } from '~/frontend/types/diagram';
import { ENTRY_EDGE_MARGIN, ENTRY_SHIFTS } from '~/frontend/views/diagram/constants';
import { computeLinkGeometry } from './computeLinkGeometry';
import { segmentOverlapsUsed } from './segmentOverlapsUsed';

interface RoutedLink {
  geometry: LinkGeometry;
  segments: Segment[];
}

function countCrowded(segments: Segment[], used: Segment[]): number {
  const crowded = segments.filter((segment) => segmentOverlapsUsed(segment, used));
  return crowded.length;
}

// Đường vẽ ra mà dính sát đường của môn khác thì thử nhích điểm vào ô lên/xuống một chút, lấy cách ít dính nhất.
export function routeWithClearEntry(from: CellRect, to: CellRect, layout: RoutingLayout, used: Segment[], entryOffset: number): RoutedLink {
  const limit = to.height / 2 - ENTRY_EDGE_MARGIN;
  let best = computeLinkGeometry(from, to, layout, used, entryOffset);
  let bestCount = countCrowded(best.segments, used);
  for (const shift of ENTRY_SHIFTS) {
    if (bestCount === 0) {
      break;
    }
    const offset = entryOffset + shift;
    if (Math.abs(offset) > limit) {
      continue;
    }
    const candidate = computeLinkGeometry(from, to, layout, used, offset);
    const count = countCrowded(candidate.segments, used);
    if (count < bestCount) {
      best = candidate;
      bestCount = count;
    }
  }
  return best;
}
