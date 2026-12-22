import type { PDFDocumentProxy } from 'pdfjs-dist';

// Bề rộng trang ở tỉ lệ 1 (điểm PDF), để tính tỉ lệ vẽ thumbnail.
export async function readPageWidth(doc: PDFDocumentProxy, pageNumber: number): Promise<number> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 1 });
  return viewport.width;
}
