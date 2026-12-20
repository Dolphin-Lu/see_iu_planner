import type { Point, Segment } from '~/frontend/types/diagram';

// Moi cap diem lien tiep thanh mot doan.
export function pointsToSegments(points: Point[]): Segment[] {
  const segments: Segment[] = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    segments.push({ ax: start.x, ay: start.y, bx: end.x, by: end.y });
  }
  return segments;
}
