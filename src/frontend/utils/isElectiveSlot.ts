import { isGeneralSlot } from './isGeneralSlot';

export function isElectiveSlot(code: string): boolean {
  if (isGeneralSlot(code)) return true;
  if (code.startsWith('EEAC-E')) return true;
  return code.startsWith('EE-E');
}
