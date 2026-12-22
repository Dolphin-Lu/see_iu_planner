import type { PDFDocumentProxy } from 'pdfjs-dist';
import { JPEG_MIME, PDF_POINTS_PER_INCH } from '~/frontend/views/diagram/constants';
import { startPageRender } from './startPageRender';

export interface JpegPage {
  bytes: Uint8Array;
  width: number;
  height: number;
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, JPEG_MIME, quality);
  });
}

// Vẽ trang ra JPEG ở độ phân giải (dpi) và chất lượng cho trước.
export async function renderPageToJpeg(doc: PDFDocumentProxy, pageNumber: number, canvas: HTMLCanvasElement, dpi: number, quality: number): Promise<JpegPage> {
  const scale = dpi / PDF_POINTS_PER_INCH;
  const render = await startPageRender(doc, pageNumber, canvas, scale);
  await render.done;
  const blob = await canvasToBlob(canvas, quality);
  if (!blob) {
    throw new Error('Không tạo được ảnh từ trang PDF.');
  }
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  return { bytes, width: canvas.width, height: canvas.height };
}
