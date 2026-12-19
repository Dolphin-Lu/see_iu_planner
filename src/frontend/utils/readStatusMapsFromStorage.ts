import { readLocal } from '~/frontend/lib/browserStorage';
import type { StatusByCode, StatusByMajor } from '~/frontend/types/progress';
import { createEmptyStatusMaps } from './createEmptyStatusMaps';
import { pickStatusMaps } from './pickStatusMaps';

export function readStatusMapsFromStorage(key: string): StatusByMajor {
  try {
    const raw = readLocal(key) || '{}';
    const saved = JSON.parse(raw) as Record<string, StatusByCode>;
    return pickStatusMaps(saved);
  } catch {
    return createEmptyStatusMaps();
  }
}
