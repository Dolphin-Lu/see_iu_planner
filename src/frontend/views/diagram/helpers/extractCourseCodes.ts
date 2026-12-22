// PDF hay tách chữ kiểu "M A001I U" nên bỏ khoảng trắng trước khi dò mã.
export function extractCourseCodes(line: string): string[] {
  const compact = line.replace(/\s/g, '');
  const matches = compact.match(/[A-Z]{2,5}\d{3,5}(?:IU)?/g);
  return matches ?? [];
}
