import { create } from 'zustand';
import { KEY_PASSWORD } from '~/frontend/constants';
import { readSession, removeSession, writeSession } from '~/frontend/lib/browserStorage';

interface AuthStore {
  password: string;
  loadPassword: () => void;
  setPassword: (password: string) => void;
  clearPassword: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  password: '',

  loadPassword: () => {
    const saved = readSession(KEY_PASSWORD) || '';
    set({ password: saved });
  },

  setPassword: (password) => {
    writeSession(KEY_PASSWORD, password);
    set({ password });
  },

  clearPassword: () => {
    removeSession(KEY_PASSWORD);
    set({ password: '' });
  },
}));
