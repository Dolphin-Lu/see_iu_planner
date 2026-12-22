import type { PDFDocumentProxy } from 'pdfjs-dist';
import { MAX_UPLOAD_BYTES } from '~/frontend/constants';
import { RENDER_LEVELS, SELECTION_FILE_NAME, SELECTION_SIZE_MARGIN, SELECTION_TOO_LARGE_CODE } from '~/frontend/views/diagram/constants';
import { buildPdfFromJpegs } from './buildPdfFromJpegs';
import { renderPageToJpeg } from './renderPageToJpeg';
import type { JpegPage } from './renderPageToJpeg';

export interface BuildProgress {
  done: number;
  total: number;
  attempt: number;
  attemptCount: number;
  mode: 'text' | 'image';
}

function throwIfAborted(signal: AbortSignal): void {
  if (signal.aborted) {
    throw new DOMException('Đã hủy', 'AbortError');
  }
}

// Vẽ các trang đã chọn ra JPEG rồi ghép thành PDF nhỏ; hạ dpi/chất lượng dần tới khi nhỏ hơn giới hạn gửi.
export async function buildSelectionPdf(doc: PDFDocumentProxy, pageNumbers: number[], onProgress: (progress: BuildProgress) => void, signal: AbortSignal): Promise<File> {
  const canvas = document.createElement('canvas');
  const sizeLimit = MAX_UPLOAD_BYTES * SELECTION_SIZE_MARGIN;
  const attemptCount = RENDER_LEVELS.length;
  try {
    for (let levelIndex = 0; levelIndex < attemptCount; levelIndex += 1) {
      const level = RENDER_LEVELS[levelIndex];
      const jpegs: JpegPage[] = [];
      for (let pageIndex = 0; pageIndex < pageNumbers.length; pageIndex += 1) {
        throwIfAborted(signal);
        onProgress({ done: pageIndex, total: pageNumbers.length, attempt: levelIndex + 1, attemptCount, mode: 'image' });
        const jpeg = await renderPageToJpeg(doc, pageNumbers[pageIndex], canvas, level.dpi, level.quality);
        jpegs.push(jpeg);
      }
      throwIfAborted(signal);
      onProgress({ done: pageNumbers.length, total: pageNumbers.length, attempt: levelIndex + 1, attemptCount, mode: 'image' });
      const pdfBytes = await buildPdfFromJpegs(jpegs, level.dpi);
      if (pdfBytes.length <= sizeLimit) {
        const blobPart = new Uint8Array(pdfBytes);
        return new File([blobPart], SELECTION_FILE_NAME, { type: 'application/pdf' });
      }
    }
    throw new Error(SELECTION_TOO_LARGE_CODE);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
