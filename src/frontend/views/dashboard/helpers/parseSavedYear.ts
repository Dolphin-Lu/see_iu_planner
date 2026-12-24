import type { YearTab } from './buildYearTabs';

// Đọc năm đã lưu. Giá trị lạ hoặc năm không có trong lộ trình thì coi như chưa chọn.
export function parseSavedYear(saved: string | null, tabs: YearTab[]): number | 'all' | null {
  if (saved === 'all') return 'all';
  const matched = tabs.find((tab) => String(tab.year) === saved);
  return matched ? matched.year : null;
}
