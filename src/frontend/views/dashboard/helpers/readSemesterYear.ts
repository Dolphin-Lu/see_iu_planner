// "Năm 3 – Học kỳ 1 (...)" → 3. Tên lạ thì coi như năm 1.
export function readSemesterYear(title: string): number {
  const matched = title.match(/Năm\s*(\d)/);
  return matched ? Number(matched[1]) : 1;
}
