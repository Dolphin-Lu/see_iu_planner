import { useCallback, useEffect, useState } from 'react';
import { getExtractQuota } from '~/frontend/services';
import type { ExtractQuota } from '~/shared/types/extraction';
import { describeQuota } from '~/frontend/utils';

export interface UseExtractQuotaResult {
  lineText: string;
  isExhausted: boolean;
  exhaustedText: string;
  refresh: () => Promise<void>;
}

// Hạn mức đọc tài liệu theo tháng (chung cho tải file và dán). Gọi refresh sau mỗi lần đọc.
export function useExtractQuota(isEnabled: boolean): UseExtractQuotaResult {
  const [quota, setQuota] = useState<ExtractQuota | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await getExtractQuota();
      if (!result.ok || !result.body.quota) return;
      setQuota(result.body.quota);
    } catch {
      // Lỗi mạng: giữ số cũ, lần đọc sau sẽ cập nhật lại.
    }
  }, []);

  useEffect(() => {
    if (!isEnabled) return;
    refresh();
  }, [isEnabled, refresh]);

  const description = describeQuota(quota);
  return { ...description, refresh };
}
