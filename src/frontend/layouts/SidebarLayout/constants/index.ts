import { ROUTE_DIAGRAM, ROUTE_HOME, ROUTE_TIMETABLE } from '~/frontend/constants';

export interface SidebarEntry {
  href: string;
  label: string;
  iconPath: string;
}

export const SIDEBAR_ENTRIES: SidebarEntry[] = [
  {
    href: ROUTE_HOME,
    label: 'Sơ đồ môn học',
    iconPath:
      'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
  },
  {
    href: ROUTE_DIAGRAM,
    label: 'Vẽ sơ đồ',
    iconPath: 'M4 6h6v4H4V6zm10 8h6v4h-6v-4zM10 8h2a2 2 0 012 2v4',
  },
  {
    href: ROUTE_TIMETABLE,
    label: 'Vẽ thời khóa biểu',
    iconPath: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  },
];

export const MENU_ICON_PATH = 'M4 6h16M4 12h16M4 18h16';
export const OPEN_LABEL = 'Mở rộng thanh điều hướng';
export const CLOSE_LABEL = 'Thu gọn thanh điều hướng';
