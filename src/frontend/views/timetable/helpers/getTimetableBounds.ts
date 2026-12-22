import type { TimetableSession } from '~/shared/types/extraction';
import {
  TIMETABLE_FIRST_DAY,
  TIMETABLE_LAST_DAY,
  TIMETABLE_LAST_PERIOD,
} from '~/shared/constants/timetableGrid';

export interface TimetableBounds {
  days: number[];
  periodCount: number;
}

// Luoi co dinh Thu Hai-Chu nhat, tiet 1-12; ban cu con buoi vuot 12 thi keo dai them de van hien.
export function getTimetableBounds(sessions: TimetableSession[]): TimetableBounds {
  let periodCount = TIMETABLE_LAST_PERIOD;
  sessions.forEach((session) => {
    const endPeriod = session.startPeriod + session.periodCount - 1;
    if (endPeriod > periodCount) {
      periodCount = endPeriod;
    }
  });
  const days: number[] = [];
  for (let day = TIMETABLE_FIRST_DAY; day <= TIMETABLE_LAST_DAY; day += 1) {
    days.push(day);
  }
  return { days, periodCount };
}
