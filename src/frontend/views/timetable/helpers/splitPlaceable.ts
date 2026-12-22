import type { TimetableSession, UnplacedSession } from '~/shared/types/extraction';
import { isSlotInGrid } from '~/shared/utils/timetableRules';
import { OUTSIDE_GRID_REASON } from '~/frontend/views/timetable/constants';

export interface PlaceableSplit {
  placed: TimetableSession[];
  outside: UnplacedSession[];
}

function toUnplaced(session: TimetableSession): UnplacedSession {
  return {
    courseCode: session.courseCode,
    courseName: session.courseName,
    group: session.group,
    credits: session.credits,
    classId: session.classId,
    dayOfWeek: session.dayOfWeek,
    startPeriod: session.startPeriod,
    periodCount: session.periodCount,
    startTime: null,
    endTime: null,
    room: session.room,
    startDate: session.startDate,
    endDate: session.endDate,
    reason: OUTSIDE_GRID_REASON,
  };
}

// Buoi nam ngoai luoi khong bi bo: chuyen sang khay "Chua xep duoc" de nguoi dung sua tay.
export function splitPlaceable(sessions: TimetableSession[]): PlaceableSplit {
  const placed: TimetableSession[] = [];
  const outside: UnplacedSession[] = [];
  sessions.forEach((session) => {
    if (isSlotInGrid(session)) {
      placed.push(session);
      return;
    }
    outside.push(toUnplaced(session));
  });
  return { placed, outside };
}
