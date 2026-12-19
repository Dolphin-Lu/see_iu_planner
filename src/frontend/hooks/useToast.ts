import { useUiStore } from '~/frontend/store';
import type { ToastState } from '~/frontend/types/ui';

export function useToastState(): ToastState {
  return useUiStore((state) => state.toast);
}

export function useToast(): (message: string) => void {
  return useUiStore((state) => state.showToast);
}
