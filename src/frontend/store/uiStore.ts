import { create } from 'zustand';
import { TOAST_DURATION_MS } from '~/frontend/constants';
import type { ToastState } from '~/frontend/types/ui';

interface UiStore {
  toast: ToastState;
  openCourseCode: string | null;
  showToast: (message: string) => void;
  openCourse: (code: string) => void;
  closeCourse: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useUiStore = create<UiStore>((set, get) => ({
  toast: { message: '', isVisible: false },
  openCourseCode: null,

  showToast: (message) => {
    set({ toast: { message, isVisible: true } });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      const lastMessage = get().toast.message;
      set({ toast: { message: lastMessage, isVisible: false } });
    }, TOAST_DURATION_MS);
  },

  openCourse: (code) => {
    set({ openCourseCode: code });
  },

  closeCourse: () => {
    set({ openCourseCode: null });
  },
}));
