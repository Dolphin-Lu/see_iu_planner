import type { Point } from '~/frontend/types/diagram';

function isSame(first: Point, second: Point): boolean {
  return first.x === second.x && first.y === second.y;
}

function isStraight(first: Point, middle: Point, last: Point): boolean {
  const sameX = first.x === middle.x && middle.x === last.x;
  const sameY = first.y === middle.y && middle.y === last.y;
  return sameX || sameY;
}

// Bo diem trung va diem nam thang hang giua hai diem khac.
export function simplifyPoints(points: Point[]): Point[] {
  const unique: Point[] = [];
  points.forEach((point) => {
    const last = unique[unique.length - 1];
    if (last && isSame(last, point)) {
      return;
    }
    unique.push(point);
  });
  const result: Point[] = [];
  unique.forEach((point, index) => {
    const before = result[result.length - 1];
    const after = unique[index + 1];
    if (before && after && isStraight(before, point, after)) {
      return;
    }
    result.push(point);
  });
  return result;
}
