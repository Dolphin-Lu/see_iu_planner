import type { Course } from '~/frontend/types/course';
import { getElectivePool } from './getElectivePool';
import { isGeneralSlot } from './isGeneralSlot';

export function getSlotPool(major: string, slotCode: string): Course[] {
  if (isGeneralSlot(slotCode)) return getElectivePool('GENERAL');
  return getElectivePool(major);
}
