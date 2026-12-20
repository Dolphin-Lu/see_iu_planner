import { useEffect, useMemo } from 'react';
import { useProgressStore } from '~/frontend/store';
import type { StatusByCode } from '~/frontend/types/progress';
import { mergeStatusByCode } from '~/frontend/views/diagram/helpers';

// Chỉ ĐỌC trạng thái đậu/rớt sinh viên đã đánh ở dashboard (store nạp từ localStorage sau mount, kể cả khi vào thẳng URL).
export function useProgressStatuses(): StatusByCode {
  const loadProgress = useProgressStore((state) => state.load);
  const statusMap = useProgressStore((state) => state.statusMap);
  const major = useProgressStore((state) => state.major);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  return useMemo(() => mergeStatusByCode(statusMap, major), [statusMap, major]);
}
