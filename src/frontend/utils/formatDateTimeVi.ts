const EMPTY_DATE_TEXT = '—';

export function formatDateTimeVi(isoText: string | null | undefined): string {
  if (!isoText) {
    return EMPTY_DATE_TEXT;
  }
  const date = new Date(isoText);
  if (Number.isNaN(date.getTime())) {
    return EMPTY_DATE_TEXT;
  }
  const formatter = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return formatter.format(date);
}
