export function normalizeStudentId(rawId: string | null | undefined): string {
  const text = rawId || '';
  const trimmed = text.trim();
  return trimmed.toUpperCase();
}
