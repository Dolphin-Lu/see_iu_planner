// Doc so nguyen tu o nhap, ep vao khoang [min, max]; khong phai so thi tra fallback.
export function parseBoundedInt(value: string, min: number, max: number, fallback: number): number {
  const parsed = Math.trunc(Number(value));
  if (value.trim() === '' || Number.isNaN(parsed)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, parsed));
}
