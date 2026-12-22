import type { PDFDocumentProxy } from 'pdfjs-dist';
import { isBoxLayoutPage } from './isBoxLayoutPage';
import { readPageLines } from './readPageLines';
import { throwIfAborted } from './throwIfAborted';

export interface SelectionText {
  text: string;
  averageChars: number;
  hasBoxPage: boolean;
}

// Lấy lớp chữ thật của các trang đã chọn (theo thứ tự trang), mỗi trang đặt sau một dòng "=== Trang N ===".
// averageChars: số ký tự chữ trung bình mỗi trang, dùng để biết PDF có lớp chữ hay chỉ là ảnh quét.
// hasBoxPage: có trang dạng sơ đồ hộp, phải gửi ảnh dù có lớp chữ.
export async function buildSelectionText(doc: PDFDocumentProxy, pageNumbers: number[], onProgress: (done: number, total: number) => void, signal: AbortSignal): Promise<SelectionText> {
  const blocks: string[] = [];
  let letterCount = 0;
  let hasBoxPage = false;
  for (let index = 0; index < pageNumbers.length; index += 1) {
    throwIfAborted(signal);
    onProgress(index, pageNumbers.length);
    const lines = await readPageLines(doc, pageNumbers[index]);
    const body = lines.join('\n');
    const block = `=== Trang ${pageNumbers[index]} ===\n${body}`;
    blocks.push(block);
    letterCount += block.replace(/\s/g, '').length;
    if (isBoxLayoutPage(lines)) {
      hasBoxPage = true;
    }
  }
  onProgress(pageNumbers.length, pageNumbers.length);
  const averageChars = Math.round(letterCount / Math.max(pageNumbers.length, 1));
  const text = blocks.join('\n');
  return { text, averageChars, hasBoxPage };
}
