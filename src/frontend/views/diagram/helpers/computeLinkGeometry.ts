import type { CellRect, LinkGeometry, RoutingLayout, Segment } from '~/frontend/types/diagram';
import { buildRoundedPath } from './buildRoundedPath';
import { findPolylineMiddle } from './findPolylineMiddle';
import { pointsToSegments } from './pointsToSegments';
import { routeLink } from './routeLink';

interface ComputedLink {
  geometry: LinkGeometry;
  segments: Segment[];
}

// Hinh hoc duong noi hai o: duong truc giao bo goc. `used` la cac doan can tranh, `entryOffset` lech do cao diem vao.
export function computeLinkGeometry(from: CellRect, to: CellRect, layout: RoutingLayout, used: Segment[], entryOffset: number): ComputedLink {
  const points = routeLink(from, to, layout, used, entryOffset);
  const path = buildRoundedPath(points);
  const middle = findPolylineMiddle(points);
  const segments = pointsToSegments(points);
  const isStraight = segments.length === 1;
  return { geometry: { path, midX: middle.x, midY: middle.y, isStraight }, segments };
}
