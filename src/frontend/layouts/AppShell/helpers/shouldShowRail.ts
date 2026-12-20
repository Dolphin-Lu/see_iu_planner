import { SIDEBAR_ENTRIES } from '~/frontend/layouts/SidebarLayout/constants';

// Rail chỉ hiện ở các trang có mục trong sidebar (/, /diagram, /timetable).
export function shouldShowRail(pathname: string, isSignedIn: boolean): boolean {
  if (!isSignedIn) {
    return false;
  }
  const hrefs = SIDEBAR_ENTRIES.map((entry) => entry.href);
  return hrefs.includes(pathname);
}
