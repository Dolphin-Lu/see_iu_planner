import type * as PdfJs from 'pdfjs-dist';

export type PdfModule = typeof PdfJs;

let cachedModule: PdfModule | null = null;

// Chỉ nạp pdfjs ở trình duyệt (import động). Worker tự host cùng bản build, không dùng CDN ngoài.
export async function loadPdfModule(): Promise<PdfModule> {
  if (cachedModule) {
    return cachedModule;
  }
  const pdfModule = await import('pdfjs-dist');
  const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url);
  pdfModule.GlobalWorkerOptions.workerSrc = workerUrl.toString();
  cachedModule = pdfModule;
  return pdfModule;
}
