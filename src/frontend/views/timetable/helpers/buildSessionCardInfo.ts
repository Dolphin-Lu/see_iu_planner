import type { TimetableSession } from '~/shared/types/extraction';
import { formatPeriodRange, getLastPeriod } from '~/shared/utils/timetableRules';
import { getDayLabel } from '~/frontend/utils';
import { formatSessionDates } from './formatSessionDates';
import type { SessionCardInfo } from '~/frontend/types/timetable';

export function buildSessionCardInfo(session: TimetableSession): SessionCardInfo {
  const lastPeriod = getLastPeriod(session);
  const periodText = session.periodCount === 1 ? `Tiết ${session.startPeriod}` : `Tiết ${session.startPeriod}–${lastPeriod}`;
  const timeText = formatPeriodRange(session.startPeriod, session.periodCount);
  const roomText = session.room ? `Phòng: ${session.room}` : '';
  return {
    courseCode: session.courseCode,
    courseName: session.courseName,
    dayText: getDayLabel(session.dayOfWeek),
    periodText,
    timeText,
    roomText,
    dateText: formatSessionDates(session.startDate, session.endDate),
  };
}
