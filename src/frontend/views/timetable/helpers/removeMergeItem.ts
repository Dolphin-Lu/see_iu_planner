import type { MergeItem } from '~/frontend/types/timetable';

export function removeMergeItem(items: MergeItem[], index: number): MergeItem[] {
  return items.filter((_item, position) => position !== index);
}
