// "EE001, ee002 ;EE003" -> ["EE001","EE002","EE003"] (khong trung, bo chuoi rong).
export function parseCodeList(text: string): string[] {
  const parts = text.split(/[\s,;]+/);
  const upper = parts.map((part) => part.trim().toUpperCase());
  const filled = upper.filter((part) => part.length > 0);
  const unique = Array.from(new Set(filled));
  return unique;
}
