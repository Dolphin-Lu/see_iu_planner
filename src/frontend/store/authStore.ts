import { create } from 'zustand';
import { KEY_PASSWORD } from '~/frontend/constants';
import { removeSession } from '~/frontend/lib/browserStorage';

interface AuthStore {
  isAuthenticated: boolean;
  // Đã hỏi server về phiên đăng nhập một lần cho cả app (các trang chỉ đọc cờ này).
  isReady: boolean;
  setReady: (isReady: boolean) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  purgeLegacyPassword: () => void;
}

// Phien dang nhap nam o cookie HttpOnly (JS khong doc duoc); store chi nho "dang dang nhap hay chua".
export const useAuthStore = create<AuthStore>((set) => ({
  isAuthenticated: false,
  isReady: false,

  setReady: (isReady) => {
    set({ isReady });
  },

  setAuthenticated: (isAuthenticated) => {
    set({ isAuthenticated });
  },

  // Khoa cu see_iu_pw (mat khau trong sessionStorage) khong con dung: xoa neu con sot.
  purgeLegacyPassword: () => {
    removeSession(KEY_PASSWORD);
  },
}));
