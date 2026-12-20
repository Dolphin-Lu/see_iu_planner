import type { ExtractionData, TimetableSession } from '~/shared/types/extraction';
import { NEW_SESSION_DAY, NEW_SESSION_PERIOD_COUNT, NEW_SESSION_START_PERIOD } from '~/frontend/constants';

// Them mot buoi hoc trong de nguoi dung nhap tay (gia tri mac dinh hop le ve kieu; ma mon de trong).
export function addTimetableSession(data: ExtractionData): ExtractionData {
  if (!data.timetable) {
    return data;
  }
  const blank: TimetableSession = {
    courseCode: '',
    courseName: '',
    group: null,
    credits: null,
    classId: null,
    dayOfWeek: NEW_SESSION_DAY,
    startPeriod: NEW_SESSION_START_PERIOD,
    periodCount: NEW_SESSION_PERIOD_COUNT,
    room: null,
    startDate: null,
    endDate: null,
  };
  const sessions = [...data.timetable.sessions, blank];
  return { ...data, timetable: { ...data.timetable, sessions } };
}
