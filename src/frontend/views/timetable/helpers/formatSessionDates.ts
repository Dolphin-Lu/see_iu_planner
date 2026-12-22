function splitDate(value: string): { year: string; day: string; month: string } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  return { year: match[1], month: match[2], day: match[3] };
}

// "25/01 → 30/05" (cung nam, bo nam); khac nam thi ghi du nam; thieu ngay nao thi khong hien.
export function formatSessionDates(startDate: string | null, endDate: string | null): string {
  if (!startDate || !endDate) {
    return '';
  }
  const start = splitDate(startDate);
  const end = splitDate(endDate);
  if (!start || !end) {
    return '';
  }
  if (start.year === end.year) {
    return `${start.day}/${start.month} → ${end.day}/${end.month}`;
  }
  return `${start.day}/${start.month}/${start.year} → ${end.day}/${end.month}/${end.year}`;
}
