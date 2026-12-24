import type { ElectiveSlot } from '~/frontend/types/diagram';

// Ô sẽ nhận môn vừa bấm: ô trống đầu tiên; nhóm chỉ có một ô thì thay luôn môn cũ. Hết chỗ thì trả null.
export function findSlotForElective(slots: ElectiveSlot[]): ElectiveSlot | null {
  if (slots.length === 1) {
    return slots[0];
  }
  const empty = slots.find((slot) => slot.selectedCode === '');
  return empty ?? null;
}
