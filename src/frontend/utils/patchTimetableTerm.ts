import type { ExtractionData } from '~/shared/types/extraction';

export function patchTimetableTerm(data: ExtractionData, term: string): ExtractionData {
  if (!data.timetable) {
    return data;
  }
  const cleaned = term.trim();
  const nextTerm = cleaned.length > 0 ? cleaned : null;
  return { ...data, timetable: { ...data.timetable, term: nextTerm } };
}
