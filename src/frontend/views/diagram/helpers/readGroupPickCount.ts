// "Chọn 3 trong 12 môn" -> 3; nhãn khác thì tính mọi môn trong nhóm.
export function readGroupPickCount(label: string): number {
  const match = label.match(/Chọn\s+(\d+)\s+trong/i);
  if (!match) {
    return Number.POSITIVE_INFINITY;
  }
  return Number(match[1]);
}
