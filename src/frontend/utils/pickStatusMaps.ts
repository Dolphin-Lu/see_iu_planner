import type { StatusByCode, StatusByMajor } from '~/frontend/types/progress';

export function pickStatusMaps(saved: Record<string, StatusByCode> | undefined): StatusByMajor {
  const cea = (saved && saved.CEA) || {};
  const et = (saved && saved.ET) || {};
  return { CEA: cea, ET: et };
}
