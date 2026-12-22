import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { RequisiteMap } from '~/frontend/types/diagram';
import { extractCourseCodes } from './extractCourseCodes';
import { isBoxLayoutPage } from './isBoxLayoutPage';
import { isDiagramPage } from './isDiagramPage';
import { parseRequisites } from './parseRequisites';
import { readPageLines } from './readPageLines';
import { throwIfAborted } from './throwIfAborted';

export interface PdfScanResult {
  diagramPages: number[];
  hasBoxPage: boolean;
  diagramCodes: string[];
  requisites: RequisiteMap;
}

// Đọc lớp chữ mọi trang ngay trên máy: tìm trang sơ đồ và quan hệ giữa các môn.
export async function scanPdfPages(doc: PDFDocumentProxy, onProgress: (done: number, total: number) => void, signal: AbortSignal): Promise<PdfScanResult> {
  const diagramPages: number[] = [];
  const allLines: string[] = [];
  const diagramCodes = new Set<string>();
  let hasBoxPage = false;
  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    throwIfAborted(signal);
    onProgress(pageNumber - 1, doc.numPages);
    const lines = await readPageLines(doc, pageNumber);
    if (isDiagramPage(lines)) {
      diagramPages.push(pageNumber);
      hasBoxPage = hasBoxPage || isBoxLayoutPage(lines);
      const pageCodes = lines.flatMap(extractCourseCodes);
      pageCodes.forEach((code) => diagramCodes.add(code));
    }
    allLines.push(...lines);
  }
  throwIfAborted(signal);
  const requisites = parseRequisites(allLines);
  return { diagramPages, hasBoxPage, diagramCodes: [...diagramCodes], requisites };
}
