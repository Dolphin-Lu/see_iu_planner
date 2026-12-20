// Canh bao nao nhac toi ma mon nay thi danh dau dong do. Ma rong thi khong khop canh bao nao.
export function findCourseWarnings(code: string, warnings: string[]): string[] {
  if (code === '') {
    return [];
  }
  const upperCode = code.toUpperCase();
  return warnings.filter((warning) => warning.toUpperCase().includes(upperCode));
}
