import { PDFDocument } from 'pdf-lib';
import { PDF_POINTS_PER_INCH } from '~/frontend/views/diagram/constants';
import type { JpegPage } from './renderPageToJpeg';

// Ghép các ảnh JPEG thành một PDF nhỏ, mỗi ảnh một trang (kích thước trang theo dpi).
export async function buildPdfFromJpegs(pages: JpegPage[], dpi: number): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const pointsPerPixel = PDF_POINTS_PER_INCH / dpi;
  for (const page of pages) {
    const image = await pdf.embedJpg(page.bytes);
    const width = page.width * pointsPerPixel;
    const height = page.height * pointsPerPixel;
    const pdfPage = pdf.addPage([width, height]);
    pdfPage.drawImage(image, { x: 0, y: 0, width, height });
  }
  return pdf.save();
}
