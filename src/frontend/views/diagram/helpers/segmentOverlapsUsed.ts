import type { Segment } from '~/frontend/types/diagram';
import { MIN_LINE_GAP } from '~/frontend/views/diagram/constants';

const MIN_SHARED_LENGTH = 0.5;

function sharedLength(firstMin: number, firstMax: number, secondMin: number, secondMax: number): number {
  const start = Math.max(firstMin, secondMin);
  const end = Math.min(firstMax, secondMax);
  return end - start;
}

function isVertical(segment: Segment): boolean {
  return segment.ax === segment.bx;
}

function overlapsOne(segment: Segment, other: Segment): boolean {
  if (isVertical(segment) !== isVertical(other)) {
    return false;
  }
  if (isVertical(segment)) {
    const sameLane = Math.abs(segment.ax - other.ax) < MIN_LINE_GAP;
    const shared = sharedLength(Math.min(segment.ay, segment.by), Math.max(segment.ay, segment.by), Math.min(other.ay, other.by), Math.max(other.ay, other.by));
    return sameLane && shared > MIN_SHARED_LENGTH;
  }
  const sameLane = Math.abs(segment.ay - other.ay) < MIN_LINE_GAP;
  const shared = sharedLength(Math.min(segment.ax, segment.bx), Math.max(segment.ax, segment.bx), Math.min(other.ax, other.bx), Math.max(other.ax, other.bx));
  return sameLane && shared > MIN_SHARED_LENGTH;
}

// Doan nay co chong len doan da dung cua duong khac (cung lan hoac qua sat, cung khoang) khong.
export function segmentOverlapsUsed(segment: Segment, used: Segment[]): boolean {
  return used.some((other) => overlapsOne(segment, other));
}
