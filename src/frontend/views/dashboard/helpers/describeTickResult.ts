import type { CodesToTick } from './getCodesToTick';

export function describeTickResult(result: CodesToTick): string {
  const parts = [`Đã tick đậu ${result.codes.length} môn.`];
  if (result.failedCount > 0) parts.push(`Giữ nguyên ${result.failedCount} môn đang đánh dấu Rớt.`);
  if (result.emptySlotCount > 0) parts.push(`Còn ${result.emptySlotCount} ô tự chọn chưa chọn môn.`);
  return parts.join(' ');
}
