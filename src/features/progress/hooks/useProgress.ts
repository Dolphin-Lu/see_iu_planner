import { useSyncExternalStore } from 'react';
import type { ProgressState } from '~/types/progress';
import { BrowserStorage } from '~/lib/BrowserStorage';
import { ProgressStore } from '../ProgressStore';

export const progressStore = new ProgressStore(new BrowserStorage());

export function useProgress(): ProgressState {
  return useSyncExternalStore(progressStore.subscribe, progressStore.getSnapshot, progressStore.getServerSnapshot);
}
