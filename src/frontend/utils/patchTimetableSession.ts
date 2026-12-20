import type { ExtractionData, TimetableSession } from '~/shared/types/extraction';

export function patchTimetableSession(data: ExtractionData, index: number, patch: Partial<TimetableSession>): ExtractionData {
  if (!data.timetable) {
    return data;
  }
  const sessions = data.timetable.sessions.map((session, position) => {
    if (position !== index) {
      return session;
    }
    return { ...session, ...patch };
  });
  return { ...data, timetable: { ...data.timetable, sessions } };
}
