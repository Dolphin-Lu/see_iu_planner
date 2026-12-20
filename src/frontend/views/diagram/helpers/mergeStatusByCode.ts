import type { StatusByCode, StatusByMajor } from '~/frontend/types/progress';

// Gộp trạng thái đậu/rớt của mọi ngành thành một bản đồ theo mã môn; ngành đang chọn được ưu tiên.
export function mergeStatusByCode(statusMap: StatusByMajor, currentMajor: string): StatusByCode {
  const merged: StatusByCode = {};
  const otherMajors = Object.keys(statusMap).filter((major) => major !== currentMajor);
  otherMajors.forEach((major) => {
    Object.assign(merged, statusMap[major]);
  });
  const currentMap = statusMap[currentMajor] || {};
  Object.assign(merged, currentMap);
  return merged;
}
