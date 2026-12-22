import { useCallback, useRef } from 'react';
import { ROUTE_DIAGRAM } from '~/frontend/constants';
import { useAuthGuard, useExtractionFlow, usePageReset } from '~/frontend/hooks';
import { useProgressStore } from '~/frontend/store';
import type { ExtractionData } from '~/shared/types/extraction';
import type { LibrarySelection, RequisiteMap } from '~/frontend/types/diagram';
import { buildProgramHint, mergeRequisites } from '~/frontend/views/diagram/helpers';
import { useProgressStatuses } from './useProgressStatuses';
import { usePdfPagePicker } from './usePdfPagePicker';
import { useCurriculumLibrary } from './useCurriculumLibrary';

export function useDiagramPage() {
  const isReady = useAuthGuard();
  // Quan hệ nhặt từ file PDF đang đọc; dùng lại cho lượt đọc lại sau khi chọn chương trình.
  const requisitesRef = useRef<RequisiteMap>({});
  const addRequisites = useCallback((data: ExtractionData) => mergeRequisites(data, requisitesRef.current), []);
  const flow = useExtractionFlow('curriculum', isReady, addRequisites);
  const library = useCurriculumLibrary();
  const statuses = useProgressStatuses();
  const uploadPickFile = flow.upload.pickFile;
  const uploadPickText = flow.upload.pickText;
  const major = useProgressStore((state) => state.major);
  const english = useProgressStore((state) => state.english);
  const cohort = useProgressStore((state) => state.cohort);

  // Chữ lấy từ PDF: gửi kèm ngành/trình độ của người dùng để chỉ đọc đúng chương trình.
  const lastTextRef = useRef<{ text: string; programHint: string } | null>(null);
  const pickText = useCallback(
    (text: string) => {
      const programHint = buildProgramHint(major, english, cohort);
      lastTextRef.current = { text, programHint };
      void uploadPickText(text, programHint, null);
    },
    [uploadPickText, major, english, cohort],
  );

  // Tài liệu nhiều chương trình: gửi lại cùng chữ kèm tên đã chọn (máy chủ đọc lại miễn phí).
  const programChoice = flow.programChoice;
  const chooseProgram = useCallback(
    (program: string) => {
      const last = lastTextRef.current;
      if (!last || !programChoice) {
        return;
      }
      void uploadPickText(last.text, last.programHint, { extractionId: programChoice.extractionId, program });
    },
    [uploadPickText, programChoice],
  );

  const handlePickedText = useCallback(
    (text: string, requisites: RequisiteMap) => {
      requisitesRef.current = requisites;
      pickText(text);
    },
    [pickText],
  );
  const handlePickedFile = useCallback(
    (file: File, requisites: RequisiteMap) => {
      requisitesRef.current = requisites;
      void uploadPickFile(file);
    },
    [uploadPickFile],
  );

  const picker = usePdfPagePicker(handlePickedFile, handlePickedText);
  const openPicker = picker.tryOpen;
  const cancelPicker = picker.cancel;

  // PDF thì chọn trang trên máy trước; ảnh hoặc file khác đi thẳng luồng tải lên cũ.
  const pickFile = useCallback(
    (file: File) => {
      requisitesRef.current = {};
      const isTaken = openPicker(file);
      if (isTaken) {
        return;
      }
      void uploadPickFile(file);
    },
    [openPicker, uploadPickFile],
  );

  // Handbook đã có sẵn: mở sơ đồ dựng sẵn của ngành được chọn, không gửi gì đi.
  const openLibrarySelection = library.openSelection;
  const openKnownProgram = (selection: LibrarySelection) => {
    cancelPicker();
    void openLibrarySelection(selection);
  };

  const resetToStart = flow.resetToStart;
  const closeLibrary = library.close;
  const handleReset = useCallback(() => {
    cancelPicker();
    closeLibrary();
    resetToStart();
  }, [cancelPicker, closeLibrary, resetToStart]);

  const flowBackToStart = flow.backToStart;
  const backToStart = useCallback(() => {
    closeLibrary();
    flowBackToStart();
  }, [closeLibrary, flowBackToStart]);

  usePageReset(ROUTE_DIAGRAM, handleReset);
  return { isReady, statuses, ...flow, backToStart, library, picker, pickFile, chooseProgram, openKnownProgram };
}
