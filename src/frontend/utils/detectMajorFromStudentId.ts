import { normalizeStudentId } from './normalizeStudentId';

export function detectMajorFromStudentId(rawId: string | null | undefined): string | null {
  const id = normalizeStudentId(rawId);
  if (id.startsWith('EEAC')) return 'CEA';
  if (id.startsWith('AC')) return 'CEA';
  if (id.startsWith('EEET')) return 'ET';
  if (id.startsWith('ET')) return 'ET';
  if (id.startsWith('EE')) return 'ET';
  return null;
}
