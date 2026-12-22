import type { PdfModule } from './loadPdfModule';

// Cho pdfjs đọc từng đoạn của File bằng File.slice, không nạp cả file vào RAM.
export function createFileRangeTransport(pdfModule: PdfModule, file: File, initialData: Uint8Array) {
  class FileRangeTransport extends pdfModule.PDFDataRangeTransport {
    requestDataRange(begin: number, end: number): void {
      const slice = file.slice(begin, end);
      slice.arrayBuffer().then((buffer) => {
        const chunk = new Uint8Array(buffer);
        this.onDataRange(begin, chunk);
      });
    }
  }
  return new FileRangeTransport(file.size, initialData);
}
