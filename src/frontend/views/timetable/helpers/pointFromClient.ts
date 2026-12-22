import type { NormalizedPoint } from '~/frontend/types/timetable';

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

// Toa do chuot/ngon tay -> 0..1 theo khung anh.
export function pointFromClient(clientX: number, clientY: number, bounds: DOMRect): NormalizedPoint {
  const x = (clientX - bounds.left) / bounds.width;
  const y = (clientY - bounds.top) / bounds.height;
  return { x: clampUnit(x), y: clampUnit(y) };
}
