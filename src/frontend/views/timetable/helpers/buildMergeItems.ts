import type { TimetableSession } from '~/shared/types/extraction';
import type { MergeItem } from '~/frontend/types/timetable';

// Buoi dang co (old) dung truoc, buoi moi (new) dung sau.
export function buildMergeItems(existing: TimetableSession[], incoming: TimetableSession[]): MergeItem[] {
  const oldItems: MergeItem[] = existing.map((session) => ({ session, origin: 'old' }));
  const newItems: MergeItem[] = incoming.map((session) => ({ session, origin: 'new' }));
  return [...oldItems, ...newItems];
}
