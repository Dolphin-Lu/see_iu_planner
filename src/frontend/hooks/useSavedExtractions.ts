import { useCallback, useEffect, useState } from 'react';
import { deleteExtraction, getExtraction, listExtractions } from '~/frontend/services';
import type { ExtractionKind, ExtractionPublicRecord, ExtractionSummary } from '~/shared/types/extraction';
import { describeExtractError } from '~/frontend/utils';

export interface UseSavedExtractionsResult {
  // Chỉ giữ một bản đã xác nhận mới nhất của loại này.
  latest: ExtractionSummary | null;
  isLoading: boolean;
  errorText: string | null;
  pendingDeleteId: string | null;
  refresh: () => Promise<void>;
  open: (id: string) => Promise<ExtractionPublicRecord | null>;
  askDelete: (id: string) => void;
  cancelDelete: () => void;
  confirmDelete: () => Promise<void>;
}

// Chi giu ban da xac nhan moi nhat thuoc loai `kind` (so do chuong trinh hoac thoi khoa bieu).
export function useSavedExtractions(kind: ExtractionKind, isEnabled: boolean): UseSavedExtractionsResult {
  const [latest, setLatest] = useState<ExtractionSummary | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await listExtractions();
      if (!result.ok) {
        setErrorText(describeExtractError(result.status, result.body.error));
        return;
      }
      const all = result.body.items ?? [];
      const confirmedOfKind = all.filter((item) => item.status === 'confirmed' && item.kind === kind);
      const newestFirst = [...confirmedOfKind].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
      setLatest(newestFirst[0] ?? null);
      setErrorText(null);
    } catch {
      setErrorText('Không tải được danh sách đã lưu.');
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    if (!isEnabled) return;
    refresh();
  }, [isEnabled, refresh]);

  const open = useCallback(async (id: string): Promise<ExtractionPublicRecord | null> => {
    try {
      const result = await getExtraction(id);
      if (!result.ok || !result.body.record) {
        setErrorText(describeExtractError(result.status, result.body.error));
        return null;
      }
      return result.body.record;
    } catch {
      setErrorText('Không mở được bản đã lưu.');
      return null;
    }
  }, []);

  const askDelete = useCallback((id: string) => {
    setPendingDeleteId(id);
  }, []);

  const cancelDelete = useCallback(() => {
    setPendingDeleteId(null);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!pendingDeleteId) return;
    try {
      const result = await deleteExtraction(pendingDeleteId);
      if (!result.ok) {
        setErrorText(describeExtractError(result.status, result.body.error));
      }
    } catch {
      setErrorText('Không xóa được bản đã lưu.');
    }
    setPendingDeleteId(null);
    await refresh();
  }, [pendingDeleteId, refresh]);

  return { latest, isLoading, errorText, pendingDeleteId, refresh, open, askDelete, cancelDelete, confirmDelete };
}
