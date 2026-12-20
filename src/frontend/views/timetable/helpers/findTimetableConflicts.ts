import type { TimetableSession } from '~/shared/types/extraction';
import type { TimetableConflict } from '~/frontend/types/diagram';
import { getDayLabel } from '~/frontend/utils';
import { getOverlapRange } from './sessionsOverlap';

function describeConflict(first: TimetableSession, second: TimetableSession, range: [number, number]): string {
  const dayText = getDayLabel(first.dayOfWeek);
  const periodText = range[0] === range[1] ? `${range[0]}` : `${range[0]}–${range[1]}`;
  return `${first.courseName} trùng ${second.courseName} vào ${dayText}, Tiết ${periodText}`;
}

export function findTimetableConflicts(sessions: TimetableSession[]): TimetableConflict[] {
  const conflicts: TimetableConflict[] = [];
  sessions.forEach((first, firstIndex) => {
    sessions.forEach((second, secondIndex) => {
      if (secondIndex <= firstIndex) {
        return;
      }
      const range = getOverlapRange(first, second);
      if (!range) {
        return;
      }
      const text = describeConflict(first, second, range);
      conflicts.push({ firstIndex, secondIndex, text });
    });
  });
  return conflicts;
}
