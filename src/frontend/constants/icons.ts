// Nét vẽ biểu tượng (khung 24x24). Mỗi mảng môn một hình để nhìn là nhận ra, không phải đọc mã.
export const ICON_PATHS = {
  math: 'M18 5H6l7 7-7 7h12',
  physics: 'M12 12h.01M2 12a10 4 0 1 0 20 0a10 4 0 1 0-20 0M7 3.34a10 4 60 1 0 10 17.32a10 4 60 1 0-10-17.32M17 3.34a10 4 -60 1 0-10 17.32a10 4 -60 1 0 10-17.32',
  lab: 'M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9',
  language: 'M21 12a8 8 0 0 1-8 8H4l2-3.5A8 8 0 1 1 21 12ZM9 12h.01M13 12h.01M17 12h.01',
  book: 'M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2ZM12 6.5v14',
  sport: 'M7 7v10M17 7v10M4 9.5v5M20 9.5v5M7 12h10',
  circuit: 'M7 7h10v10H7ZM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  control: 'M4 7h9M19 7h1M4 17h1M11 17h9M13 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',
  chart: 'M4 20h16M7 16v-5M12 16V6M17 16V8',
  project: 'M12 4 2 9l10 5 10-5ZM6 11.5V16c3 2.5 9 2.5 12 0v-4.5',
  plus: 'M12 6v12M6 12h12',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10M17 7 7 17',
  lock: 'M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  link: 'M9.5 14.5l5-5M8 11l-2.5 2.5a3.5 3.5 0 0 0 5 5L13 16M16 13l2.5-2.5a3.5 3.5 0 0 0-5-5L11 8',
  arrowRight: 'M4 12h15M13 6l6 6-6 6',
  arrowLeft: 'M20 12H5M11 6l-6 6 6 6',
  upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',
  search: 'M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.5 15.5 21 21',
} as const;

export type IconName = keyof typeof ICON_PATHS;

// Đầu mã môn → hình. Đầu mã dài đứng trước (EEAC trước EE, ENTP trước EN).
export const CODE_PREFIX_ICONS: [string, IconName][] = [
  ['EEAC', 'control'],
  ['ENTP', 'language'],
  ['ENEE', 'circuit'],
  ['EN', 'language'],
  ['EE', 'circuit'],
  ['MA', 'math'],
  ['PH', 'physics'],
  ['CH', 'lab'],
  ['PT', 'sport'],
  ['IT', 'code'],
  ['BA', 'chart'],
];
