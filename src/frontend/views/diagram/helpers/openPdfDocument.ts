import type { PDFDocumentProxy } from 'pdfjs-dist';
import { PDF_INITIAL_BYTES, PDF_RANGE_CHUNK_BYTES } from '~/frontend/views/diagram/constants';
import { createFileRangeTransport } from './createFileRangeTransport';
import { loadPdfModule } from './loadPdfModule';

// Mở PDF cục bộ: chỉ đọc phần đầu, các đoạn còn lại đọc theo nhu cầu (xref ở cuối file, trang đang xem).
export interface OpenedPdf {
  doc: PDFDocumentProxy;
  // Hủy việc đọc và giải phóng worker.
  destroy: () => Promise<void>;
}

export async function openPdfDocument(file: File): Promise<OpenedPdf> {
  const pdfModule = await loadPdfModule();
  const headBlob = file.slice(0, PDF_INITIAL_BYTES);
  const headBuffer = await headBlob.arrayBuffer();
  const initialData = new Uint8Array(headBuffer);
  const transport = createFileRangeTransport(pdfModule, file, initialData);
  const task = pdfModule.getDocument({
    range: transport,
    disableAutoFetch: true,
    disableStream: true,
    rangeChunkSize: PDF_RANGE_CHUNK_BYTES,
  });
  const doc = await task.promise;
  return { doc, destroy: () => task.destroy() };
}
