import type { TimetableSession, UnplacedSession } from '~/shared/types/extraction';

// Chi goi sau khi getUnplacedBlocker tra null.
export function unplacedToSession(item: UnplacedSession): TimetableSession {
  return {
    courseCode: item.courseCode,
    courseName: item.courseName || item.courseCode,
    group: item.group,
    credits: item.credits,
    classId: item.classId,
    dayOfWeek: item.dayOfWeek ?? 2,
    startPeriod: item.startPeriod ?? 1,
    periodCount: item.periodCount ?? 1,
    room: item.room,
    startDate: item.startDate,
    endDate: item.endDate,
  };
}
