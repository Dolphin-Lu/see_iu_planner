import type { ExtractionData } from '~/shared/types/extraction';

export function deleteTimetableSession(data: ExtractionData, index: number): ExtractionData {
  if (!data.timetable) {
    return data;
  }
  const sessions = data.timetable.sessions.filter((_session, position) => position !== index);
  return { ...data, timetable: { ...data.timetable, sessions } };
}
