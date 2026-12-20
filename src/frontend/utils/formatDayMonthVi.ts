const EMPTY_DATE_TEXT = '—';

// dd/MM theo múi giờ Việt Nam.
export function formatDayMonthVi(isoText: string | null | undefined): string {
  if (!isoText) {
    return EMPTY_DATE_TEXT;
  }
  const date = new Date(isoText);
  if (Number.isNaN(date.getTime())) {
    return EMPTY_DATE_TEXT;
  }
  const formatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' });
  return formatter.format(date);
}
