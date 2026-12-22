import type { NormalizedPoint, RedactRect } from '~/frontend/types/timetable';

export function buildRedactRect(from: NormalizedPoint, to: NormalizedPoint): RedactRect {
  const x = Math.min(from.x, to.x);
  const y = Math.min(from.y, to.y);
  const width = Math.abs(to.x - from.x);
  const height = Math.abs(to.y - from.y);
  return { x, y, width, height };
}
