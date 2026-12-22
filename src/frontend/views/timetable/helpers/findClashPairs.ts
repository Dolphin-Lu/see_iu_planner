import { slotsClash } from '~/shared/utils/timetableRules';
import type { ClashPair, MergeItem } from '~/frontend/types/timetable';

// Moi cap de gio (ke ca trung y het): cung thu, giao tiet, giao khoang ngay.
export function findClashPairs(items: MergeItem[]): ClashPair[] {
  const pairs: ClashPair[] = [];
  items.forEach((first, firstIndex) => {
    items.forEach((second, secondIndex) => {
      if (secondIndex <= firstIndex) {
        return;
      }
      if (slotsClash(first.session, second.session)) {
        pairs.push({ firstIndex, secondIndex });
      }
    });
  });
  return pairs;
}
