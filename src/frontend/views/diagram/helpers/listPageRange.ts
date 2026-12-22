export function listPageRange(start: number, end: number): number[] {
  const pages: number[] = [];
  for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
    pages.push(pageNumber);
  }
  return pages;
}
