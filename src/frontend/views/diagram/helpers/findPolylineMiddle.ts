import type { Point } from '~/frontend/types/diagram';

function segmentLength(first: Point, second: Point): number {
  return Math.abs(first.x - second.x) + Math.abs(first.y - second.y);
}

// Diem nam giua chieu dai cua duong gap khuc (dat nhan SH).
export function findPolylineMiddle(points: Point[]): Point {
  let total = 0;
  for (let index = 0; index < points.length - 1; index += 1) {
    total += segmentLength(points[index], points[index + 1]);
  }
  let remaining = total / 2;
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    const length = segmentLength(start, end);
    if (remaining <= length && length > 0) {
      const ratio = remaining / length;
      return { x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio };
    }
    remaining -= length;
  }
  return points[0];
}
