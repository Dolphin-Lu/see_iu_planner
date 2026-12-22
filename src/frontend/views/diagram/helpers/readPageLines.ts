import type { PDFDocumentProxy } from 'pdfjs-dist';
import { groupTextLines } from './groupTextLines';

export async function readPageLines(doc: PDFDocumentProxy, pageNumber: number): Promise<string[]> {
  const page = await doc.getPage(pageNumber);
  const content = await page.getTextContent();
  const lines = groupTextLines(content);
  page.cleanup();
  return lines;
}
