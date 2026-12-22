import { useCallback, useState } from 'react';
import { useTimetableDraftStore } from '~/frontend/store';

export interface UseSessionSelectionResult {
  selectedIndex: number | null;
  isAsking: boolean;
  select: (index: number) => void;
  askRemove: () => void;
  cancel: () => void;
  confirmRemove: () => void;
}

// Chọn thẻ môn trên lưới rồi xóa khỏi BẢN NHÁP (có bước xác nhận).
export function useSessionSelection(): UseSessionSelectionResult {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isAsking, setAsking] = useState(false);

  const select = useCallback((index: number) => {
    setSelectedIndex(index);
    setAsking(false);
  }, []);

  const askRemove = useCallback(() => setAsking(true), []);

  const cancel = useCallback(() => {
    setSelectedIndex(null);
    setAsking(false);
  }, []);

  const confirmRemove = useCallback(() => {
    if (selectedIndex === null) return;
    useTimetableDraftStore.getState().removeSession(selectedIndex);
    setSelectedIndex(null);
    setAsking(false);
  }, [selectedIndex]);

  return { selectedIndex, isAsking, select, askRemove, cancel, confirmRemove };
}
