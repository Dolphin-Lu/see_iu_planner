import { GENERAL_SLOT_CODE } from '~/frontend/constants';

export function isGeneralSlot(slotCode: string): boolean {
  return slotCode === GENERAL_SLOT_CODE;
}
