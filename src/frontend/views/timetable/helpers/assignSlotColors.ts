import type { TimetableSession } from '~/shared/types/extraction';
import { TIMETABLE_SLOT_CLASSES } from '~/frontend/views/timetable/constants';

// Moi ma mon mot mau (cac buoi cung mon cung mau), theo thu tu xuat hien.
export function assignSlotColors(sessions: TimetableSession[]): Record<string, number> {
  const colors: Record<string, number> = {};
  let nextIndex = 0;
  sessions.forEach((session) => {
    if (colors[session.courseCode] !== undefined) {
      return;
    }
    colors[session.courseCode] = nextIndex % TIMETABLE_SLOT_CLASSES.length;
    nextIndex += 1;
  });
  return colors;
}
