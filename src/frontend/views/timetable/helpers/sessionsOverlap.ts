import type { TimetableSession } from '~/shared/types/extraction';

export function getOverlapRange(first: TimetableSession, second: TimetableSession): [number, number] | null {
  if (first.dayOfWeek !== second.dayOfWeek) {
    return null;
  }
  const firstEnd = first.startPeriod + first.periodCount - 1;
  const secondEnd = second.startPeriod + second.periodCount - 1;
  const start = Math.max(first.startPeriod, second.startPeriod);
  const end = Math.min(firstEnd, secondEnd);
  if (start > end) {
    return null;
  }
  return [start, end];
}
