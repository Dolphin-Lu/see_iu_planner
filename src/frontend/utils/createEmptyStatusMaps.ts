import type { StatusByMajor } from '~/frontend/types/progress';

export function createEmptyStatusMaps(): StatusByMajor {
  return { CEA: {}, ET: {} };
}
