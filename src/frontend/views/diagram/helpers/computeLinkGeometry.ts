import type { CellRect, LinkGeometry, RoutingLayout, Segment } from '~/frontend/types/diagram';
import { buildRoundedPath } from './buildRoundedPath';
import { findPolylineMiddle } from './findPolylineMiddle';
import { pointsToSegments } from './pointsToSegments';
import { routeLink } from './routeLink';

// Hinh hoc duong noi hai o: duong truc giao bo goc; ghi nho cac doan vao `used` cho duong ke tiep.
export function computeLinkGeometry(from: CellRect, to: CellRect, layout: RoutingLayout, used: Segment[]): LinkGeometry {
  const points = routeLink(from, to, layout, used);
  const path = buildRoundedPath(points);
  const middle = findPolylineMiddle(points);
  used.push(...pointsToSegments(points));
  return { path, midX: middle.x, midY: middle.y };
}
