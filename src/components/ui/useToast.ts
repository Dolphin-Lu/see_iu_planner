import { useSyncExternalStore } from 'react';
import { ToastStore } from './ToastStore';
import type { ToastState } from './ToastStore';

export const toastStore = new ToastStore();

export function useToastState(): ToastState {
  return useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getServerSnapshot);
}

export function showToast(message: string): void {
  toastStore.show(message);
}
