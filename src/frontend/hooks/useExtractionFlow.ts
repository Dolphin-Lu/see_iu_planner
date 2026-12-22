import { useCallback, useState } from 'react';
import type { ExtractionData, ExtractionKind, ExtractionPublicRecord } from '~/shared/types/extraction';
import type { DiagramScreen } from '~/frontend/types/diagram';
import { useExtractQuota } from './useExtractQuota';
import type { UseExtractQuotaResult } from './useExtractQuota';
import { useReviewDraft } from './useReviewDraft';
import type { UseReviewDraftResult } from './useReviewDraft';
import { useSavedExtractions } from './useSavedExtractions';
import type { UseSavedExtractionsResult } from './useSavedExtractions';
import { useUploadFile } from './useUploadFile';
import type { ExtractedResult, UseUploadFileResult } from './useUploadFile';

// Tài liệu có nhiều chương trình: id bản tạm ở máy chủ và các tên để người dùng chọn.
export interface ProgramChoiceState {
  extractionId: string;
  programs: string[];
}

export interface UseExtractionFlowResult {
  screen: DiagramScreen;
  viewData: ExtractionData | null;
  isUnknown: boolean;
  isWrongKind: boolean;
  programChoice: ProgramChoiceState | null;
  upload: UseUploadFileResult;
  review: UseReviewDraftResult;
  saved: UseSavedExtractionsResult;
  quota: UseExtractQuotaResult;
  handleExtracted: (result: ExtractedResult) => void;
  backToStart: () => void;
  resetToStart: () => void;
  openView: () => void;
  confirmReview: () => Promise<void>;
  openSaved: (id: string) => Promise<void>;
}

// Luồng chung của hai trang "Vẽ sơ đồ" và "Vẽ thời khóa biểu": đọc -> soát -> xác nhận -> xem.
// expectedKind: loại dữ liệu trang này nhận; đọc ra loại khác thì dừng và báo để sang trang kia.
// prepareData: chỉnh dữ liệu vừa đọc trước khi đưa vào màn soát (phải là hàm ổn định).
export function useExtractionFlow(expectedKind: ExtractionKind, isEnabled: boolean, prepareData?: (data: ExtractionData) => ExtractionData): UseExtractionFlowResult {
  const [screen, setScreen] = useState<DiagramScreen>('start');
  const [viewData, setViewData] = useState<ExtractionData | null>(null);
  const [isUnknown, setUnknown] = useState(false);
  const [isWrongKind, setWrongKind] = useState(false);
  const [programChoice, setProgramChoice] = useState<ProgramChoiceState | null>(null);
  const review = useReviewDraft();
  const saved = useSavedExtractions(expectedKind, isEnabled);
  const quota = useExtractQuota(isEnabled);
  const quotaRefresh = quota.refresh;
  const reviewStart = review.start;
  const reviewReset = review.reset;
  const savedRefresh = saved.refresh;
  const savedOpen = saved.open;

  const handleExtracted = useCallback(
    (result: ExtractedResult) => {
      const resultKind = result.data.kind;
      setUnknown(false);
      setWrongKind(false);
      setProgramChoice(null);
      if (result.programs && result.extractionId) {
        setProgramChoice({ extractionId: result.extractionId, programs: result.programs });
        return;
      }
      if (resultKind === 'unknown') {
        setUnknown(true);
        return;
      }
      // So do can id ban pending de xac nhan; thoi khoa bieu tra thang ve trinh duyet nen khong co id.
      if (resultKind === 'curriculum' && !result.extractionId) {
        setUnknown(true);
        return;
      }
      if (resultKind !== expectedKind) {
        setWrongKind(true);
        return;
      }
      const data = prepareData ? prepareData(result.data) : result.data;
      reviewStart(result.extractionId, data);
      setScreen('review');
    },
    [expectedKind, reviewStart, prepareData],
  );

  const upload = useUploadFile(handleExtracted, quotaRefresh, expectedKind);
  const uploadClearError = upload.clearError;
  const uploadCancel = upload.cancel;

  const backToStart = useCallback(() => {
    reviewReset();
    setViewData(null);
    setUnknown(false);
    setWrongKind(false);
    setProgramChoice(null);
    uploadClearError();
    setScreen('start');
  }, [reviewReset, uploadClearError]);

  // Bấm lại mục sidebar: hủy lần đọc đang chạy rồi về màn đầu.
  const resetToStart = useCallback(() => {
    uploadCancel();
    backToStart();
  }, [uploadCancel, backToStart]);

  // Xem man hinh ket qua (thoi khoa bieu: ban nhap); bo du lieu dang soat.
  const openView = useCallback(() => {
    reviewReset();
    setScreen('view');
  }, [reviewReset]);

  const confirmReview = useCallback(async () => {
    const record: ExtractionPublicRecord | null = await review.confirm();
    if (!record) return;
    setViewData(record.data);
    setScreen('view');
    await savedRefresh();
  }, [review, savedRefresh]);

  const openSaved = useCallback(
    async (id: string) => {
      const record = await savedOpen(id);
      if (!record) return;
      setViewData(record.data);
      setScreen('view');
    },
    [savedOpen],
  );

  return { screen, viewData, isUnknown, isWrongKind, programChoice, upload, review, saved, quota, handleExtracted, backToStart, resetToStart, openView, confirmReview, openSaved };
}
