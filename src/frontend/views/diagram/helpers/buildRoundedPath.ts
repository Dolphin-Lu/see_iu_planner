import type { Point } from '~/frontend/types/diagram';
import { CORNER_RADIUS } from '~/frontend/views/diagram/constants';

function distanceBetween(first: Point, second: Point): number {
  return Math.abs(first.x - second.x) + Math.abs(first.y - second.y);
}

function moveToward(from: Point, to: Point, amount: number): Point {
  const total = distanceBetween(from, to);
  const ratio = amount / total;
  return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio };
}

// Chuoi SVG path di qua cac diem, moi goc bo tron ban kinh nho.
export function buildRoundedPath(points: Point[]): string {
  const first = points[0];
  let path = `M ${first.x} ${first.y}`;
  for (let index = 1; index < points.length - 1; index += 1) {
    const before = points[index - 1];
    const corner = points[index];
    const after = points[index + 1];
    const radius = Math.min(CORNER_RADIUS, distanceBetween(before, corner) / 2, distanceBetween(corner, after) / 2);
    const entry = moveToward(corner, before, radius);
    const exit = moveToward(corner, after, radius);
    path += ` L ${entry.x} ${entry.y} Q ${corner.x} ${corner.y} ${exit.x} ${exit.y}`;
  }
  const last = points[points.length - 1];
  path += ` L ${last.x} ${last.y}`;
  return path;
}
