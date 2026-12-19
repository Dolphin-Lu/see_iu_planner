import { create } from 'zustand';

export interface EscapeEntry {
  token: symbol;
  close: () => void;
}

interface EscapeStore {
  entries: EscapeEntry[];
  push: (token: symbol, close: () => void) => void;
  remove: (token: symbol) => void;
}

export const useEscapeStore = create<EscapeStore>((set, get) => ({
  entries: [],

  push: (token, close) => {
    const entries = [...get().entries, { token, close }];
    set({ entries });
  },

  remove: (token) => {
    const entries = get().entries.filter((entry) => entry.token !== token);
    set({ entries });
  },
}));
