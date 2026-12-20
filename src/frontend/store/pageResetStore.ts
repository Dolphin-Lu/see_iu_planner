import { create } from 'zustand';

interface PageResetStore {
  // Bộ đếm theo đường dẫn: tăng một đơn vị mỗi lần người dùng bấm lại mục đang ở.
  nonces: Record<string, number>;
  requestReset: (path: string) => void;
}

export const usePageResetStore = create<PageResetStore>((set) => ({
  nonces: {},

  requestReset: (path) => {
    set((state) => {
      const current = state.nonces[path] ?? 0;
      const next = current + 1;
      return { nonces: { ...state.nonces, [path]: next } };
    });
  },
}));
