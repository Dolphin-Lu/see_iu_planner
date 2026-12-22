import type { PdfScanResult } from './scanPdfPages';

function describeRequisites(scan: PdfScanResult): string {
  const courseCount = Object.keys(scan.requisites).length;
  if (courseCount > 0) {
    return `Đã lấy sẵn tiên quyết/song hành của ${courseCount} môn từ phần chữ trong cả file, bạn không cần tích các trang đó.`;
  }
  return 'File không ghi tiên quyết bằng chữ, đường nối có thể thiếu, bạn nhớ soát lại sau khi đọc.';
}

// Câu báo khi vẫn cần người dùng chọn trang.
export function describeScanResult(scan: PdfScanResult): string {
  const requisiteText = describeRequisites(scan);
  if (scan.diagramPages.length === 0) {
    return `Không tự tìm thấy trang sơ đồ, bạn hãy tích trang có sơ đồ của ngành mình. ${requisiteText}`;
  }
  return `Tìm thấy ${scan.diagramPages.length} trang sơ đồ của nhiều ngành. Bạn chỉ cần tích trang của ngành mình. ${requisiteText}`;
}
