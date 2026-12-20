import type { TimetableSession } from '~/shared/types/extraction';
import { DEFAULT_FIRST_DAY, DEFAULT_LAST_DAY, DEFAULT_PERIOD_COUNT } from '~/frontend/views/timetable/constants';

export interface TimetableBounds {
  days: number[];
  periodCount: number;
}

// Mac dinh Thu Hai-Sau, Tiet 1-10; chi them Thu Bay/CN hoac tiet lon hon khi co buoi roi vao do.
export function getTimetableBounds(sessions: TimetableSession[]): TimetableBounds {
  let lastDay = DEFAULT_LAST_DAY;
  let periodCount = DEFAULT_PERIOD_COUNT;
  sessions.forEach((session) => {
    const endPeriod = session.startPeriod + session.periodCount - 1;
    if (session.dayOfWeek > lastDay) {
      lastDay = session.dayOfWeek;
    }
    if (endPeriod > periodCount) {
      periodCount = endPeriod;
    }
  });
  const days: number[] = [];
  for (let day = DEFAULT_FIRST_DAY; day <= lastDay; day += 1) {
    days.push(day);
  }
  return { days, periodCount };
}
