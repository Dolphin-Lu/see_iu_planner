import { useCallback, useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { MAX_UPLOAD_BYTES } from '~/frontend/constants';
import type { LibraryFaculty, RequisiteMap } from '~/frontend/types/diagram';
import {
  MAX_TEXT_CHARS,
  MIN_TEXT_CHARS_PER_PAGE,
  PICK_DIRECT_MAX_PAGES,
  PICK_MAX_PAGES,
  PICK_WINDOW_SIZE,
  TEXT_SELECTION_TOO_LONG_CODE,
} from '~/frontend/views/diagram/constants';
import { buildSelectionPdf, buildSelectionText, describeBuildError, describePdfError, describeScanResult, isAbortError, isPdfFile, listPageRange, openPdfDocument, recognizeFaculty, scanPdfPages } from '~/frontend/views/diagram/helpers';
import type { BuildProgress, OpenedPdf, PdfScanResult } from '~/frontend/views/diagram/helpers';

export type PickerPhase = 'idle' | 'opening' | 'scanning' | 'known' | 'select' | 'building';

export interface UsePdfPagePickerResult {
  phase: PickerPhase;
  doc: PDFDocumentProxy | null;
  fileName: string;
  pageCount: number;
  selected: number[];
  windowStart: number;
  windowEnd: number;
  jumpText: string;
  isFocused: boolean;
  visiblePages: number[];
  noticeText: string | null;
  errorText: string | null;
  knownFaculty: LibraryFaculty | null;
  progress: BuildProgress | null;
  tryOpen: (file: File) => boolean;
  toggle: (pageNumber: number) => void;
  setJumpText: (value: string) => void;
  submitJump: () => void;
  nextWindow: () => void;
  prevWindow: () => void;
  showAllPages: () => void;
  readOwnFile: () => Promise<void>;
  confirm: () => Promise<void>;
  cancel: () => void;
}

// Quét PDF ngay trên máy. Tìm được sơ đồ dạng bảng (hoặc chỉ một trang sơ đồ) thì gửi luôn, không bắt chọn trang.
// Sơ đồ hộp của nhiều ngành, hoặc không tìm thấy, thì mới hiện màn chọn trang.
// Có lớp chữ thật thì gửi chữ (onUseText); PDF quét hoặc trang dạng sơ đồ hộp thì vẽ ảnh rồi gửi file nhỏ (onUseFile).
export function usePdfPagePicker(onUseFile: (file: File, requisites: RequisiteMap) => void, onUseText: (text: string, requisites: RequisiteMap) => void): UsePdfPagePickerResult {
  const [phase, setPhase] = useState<PickerPhase>('idle');
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [fileName, setFileName] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [windowStart, setWindowStart] = useState(1);
  const [focusPages, setFocusPages] = useState<number[]>([]);
  const [jumpText, setJumpText] = useState('');
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [progress, setProgress] = useState<BuildProgress | null>(null);
  const [knownFaculty, setKnownFaculty] = useState<LibraryFaculty | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const openedRef = useRef<OpenedPdf | null>(null);
  const selectedRef = useRef<number[]>([]);
  const requisitesRef = useRef<RequisiteMap>({});
  const scanRef = useRef<PdfScanResult | null>(null);

  const releaseDoc = useCallback(() => {
    const current = openedRef.current;
    openedRef.current = null;
    setDoc(null);
    if (current) {
      void current.destroy();
    }
  }, []);

  const resetState = useCallback(() => {
    releaseDoc();
    setPhase('idle');
    setPageCount(0);
    selectedRef.current = [];
    setSelected([]);
    setWindowStart(1);
    setJumpText('');
    setProgress(null);
    setNoticeText(null);
    setFocusPages([]);
    setKnownFaculty(null);
    requisitesRef.current = {};
    scanRef.current = null;
  }, [releaseDoc]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      const current = openedRef.current;
      if (current) {
        void current.destroy();
      }
    };
  }, []);

  // Đọc danh sách chọn qua ref để nhiều lần bấm liên tiếp trước khi vẽ lại không ghi đè nhau.
  const writeSelected = useCallback((next: number[]) => {
    selectedRef.current = next;
    setSelected(next);
  }, []);

  const goToWindowOf = useCallback((pageNumber: number) => {
    const windowIndex = Math.floor((pageNumber - 1) / PICK_WINDOW_SIZE);
    setWindowStart(windowIndex * PICK_WINDOW_SIZE + 1);
  }, []);

  // Lấy chữ (hoặc ảnh) của các trang rồi đưa cho luồng tải lên; lỗi thì về màn chọn trang.
  const sendPages = useCallback(
    async (openedDoc: PDFDocumentProxy, pageNumbers: number[], signal: AbortSignal) => {
      setErrorText(null);
      setPhase('building');
      try {
        const handleTextProgress = (done: number, total: number) => {
          setProgress({ done, total, attempt: 1, attemptCount: 1, mode: 'text' });
        };
        const selection = await buildSelectionText(openedDoc, pageNumbers, handleTextProgress, signal);
        const hasTextLayer = selection.averageChars >= MIN_TEXT_CHARS_PER_PAGE;
        const isTextUsable = hasTextLayer && !selection.hasBoxPage;
        const requisites = requisitesRef.current;
        if (isTextUsable) {
          if (selection.text.length > MAX_TEXT_CHARS) {
            throw new Error(TEXT_SELECTION_TOO_LONG_CODE);
          }
          resetState();
          onUseText(selection.text, requisites);
          return;
        }
        const file = await buildSelectionPdf(openedDoc, pageNumbers, setProgress, signal);
        resetState();
        onUseFile(file, requisites);
      } catch (error) {
        if (isAbortError(error)) {
          return;
        }
        setErrorText(describeBuildError(error));
        setProgress(null);
        setPhase('select');
      }
    },
    [resetState, onUseFile, onUseText],
  );

  // Quét lỗi thì coi như không tìm thấy gì: người dùng vẫn tự chọn được.
  const scanDocument = useCallback(async (openedDoc: PDFDocumentProxy, signal: AbortSignal): Promise<PdfScanResult> => {
    const handleScanProgress = (done: number, total: number) => {
      setProgress({ done, total, attempt: 1, attemptCount: 1, mode: 'text' });
    };
    setPhase('scanning');
    try {
      return await scanPdfPages(openedDoc, handleScanProgress, signal);
    } catch (error) {
      if (signal.aborted) {
        throw error;
      }
      return { diagramPages: [], hasBoxPage: false, diagramCodes: [], requisites: {} };
    }
  }, []);

  const continueWithScan = useCallback(
    async (openedDoc: PDFDocumentProxy, scan: PdfScanResult, signal: AbortSignal) => {
      const foundPages = scan.diagramPages;
      requisitesRef.current = scan.requisites;
      setProgress(null);
      setNoticeText(describeScanResult(scan));
      setFocusPages(foundPages);
      const isTableOnly = foundPages.length > 0 && !scan.hasBoxPage;
      const canSendNow = isTableOnly || foundPages.length === 1;
      if (canSendNow) {
        await sendPages(openedDoc, foundPages, signal);
        return;
      }
      setPhase('select');
    },
    [sendPages],
  );

  // Handbook đã dựng sẵn thì chỉ cần hỏi ngành; file lạ mới đọc theo trang.
  const processDocument = useCallback(
    async (openedDoc: PDFDocumentProxy, signal: AbortSignal) => {
      const scan = await scanDocument(openedDoc, signal);
      const faculty = await recognizeFaculty(scan.diagramCodes).catch(() => null);
      if (signal.aborted) {
        return;
      }
      if (faculty) {
        scanRef.current = scan;
        setKnownFaculty(faculty);
        setProgress(null);
        setPhase('known');
        return;
      }
      await continueWithScan(openedDoc, scan, signal);
    },
    [scanDocument, continueWithScan],
  );

  const readOwnFile = useCallback(async () => {
    const current = openedRef.current;
    const scan = scanRef.current;
    if (!current || !scan) {
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setKnownFaculty(null);
    await continueWithScan(current.doc, scan, controller.signal);
  }, [continueWithScan]);

  const open = useCallback(
    async (file: File) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setErrorText(null);
      setFileName(file.name);
      setPhase('opening');
      try {
        const opened = await openPdfDocument(file);
        if (controller.signal.aborted) {
          void opened.destroy();
          return;
        }
        const openedDoc = opened.doc;
        const isSmall = file.size <= MAX_UPLOAD_BYTES;
        const isFewPages = openedDoc.numPages <= PICK_DIRECT_MAX_PAGES;
        if (isSmall && isFewPages) {
          void opened.destroy();
          setPhase('idle');
          onUseFile(file, {});
          return;
        }
        openedRef.current = opened;
        setDoc(openedDoc);
        setPageCount(openedDoc.numPages);
        requisitesRef.current = {};
        setNoticeText(null);
        await processDocument(openedDoc, controller.signal);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setErrorText(describePdfError(error));
        setPhase('idle');
      }
    },
    [onUseFile, processDocument],
  );

  // Trả true nếu là PDF và picker đã nhận; false thì nơi gọi tự xử lý file (ảnh...).
  const tryOpen = useCallback(
    (file: File): boolean => {
      if (file.size === 0) {
        return false;
      }
      if (!isPdfFile(file)) {
        return false;
      }
      void open(file);
      return true;
    },
    [open],
  );

  const toggle = useCallback(
    (pageNumber: number) => {
      const current = selectedRef.current;
      setErrorText(null);
      if (current.includes(pageNumber)) {
        const remaining = current.filter((item) => item !== pageNumber);
        writeSelected(remaining);
        return;
      }
      if (current.length >= PICK_MAX_PAGES) {
        setErrorText(`Chỉ chọn tối đa ${PICK_MAX_PAGES} trang.`);
        return;
      }
      const next = [...current, pageNumber];
      next.sort((first, second) => first - second);
      writeSelected(next);
    },
    [writeSelected],
  );

  const submitJump = useCallback(() => {
    const target = Number.parseInt(jumpText, 10);
    if (Number.isNaN(target) || target < 1 || target > pageCount) {
      setErrorText(`Nhập số trang từ 1 đến ${pageCount}.`);
      return;
    }
    setErrorText(null);
    goToWindowOf(target);
  }, [jumpText, pageCount, goToWindowOf]);

  const nextWindow = useCallback(() => {
    setWindowStart((current) => Math.min(current + PICK_WINDOW_SIZE, pageCount));
  }, [pageCount]);

  const prevWindow = useCallback(() => {
    setWindowStart((current) => Math.max(current - PICK_WINDOW_SIZE, 1));
  }, []);

  const confirm = useCallback(async () => {
    const current = openedRef.current;
    if (!current || selected.length === 0) {
      setErrorText('Hãy tích chọn ít nhất một trang.');
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    await sendPages(current.doc, selected, controller.signal);
  }, [selected, sendPages]);

  const showAllPages = useCallback(() => {
    goToWindowOf(focusPages[0] ?? 1);
    setFocusPages([]);
  }, [focusPages, goToWindowOf]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setErrorText(null);
    resetState();
  }, [resetState]);

  const windowEnd = Math.min(windowStart + PICK_WINDOW_SIZE - 1, pageCount);
  const isFocused = focusPages.length > 0;
  const visiblePages = isFocused ? focusPages : listPageRange(windowStart, windowEnd);

  return { phase, doc, fileName, pageCount, selected, windowStart, windowEnd, jumpText, isFocused, visiblePages, noticeText, errorText, knownFaculty, progress, tryOpen, toggle, setJumpText, submitJump, nextWindow, prevWindow, showAllPages, readOwnFile, confirm, cancel };
}
