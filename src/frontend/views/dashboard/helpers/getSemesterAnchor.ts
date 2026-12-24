// Id của khối học kỳ, để bấm một đoạn trên đường tiến độ thì cuộn tới đó.
export function getSemesterAnchor(index: number): string {
  return `hoc-ky-${index + 1}`;
}
