'use client';

import { usePathname } from 'next/navigation';
import { isActivePath } from '~/frontend/layouts/SidebarLayout/helpers';
import { useSidebarOpen, useSidebarSelect } from '~/frontend/layouts/SidebarLayout/hooks';
import { CLOSE_LABEL, MENU_ICON_PATH, OPEN_LABEL, SIDEBAR_ENTRIES } from '~/frontend/layouts/SidebarLayout/constants';
import { SidebarItem } from '~/frontend/layouts/SidebarLayout/components/SidebarItem';

const NAV_CLASS =
  'sidebar-enter group fixed left-0 top-0 z-40 h-dvh overflow-hidden bg-primary text-on-primary shadow-pop px-1 md:px-2 py-2 flex flex-col gap-2 ' +
  'w-(--sidebar-rail-width) hover:w-(--sidebar-open-width) has-focus-visible:w-(--sidebar-open-width) data-[open=true]:w-(--sidebar-open-width) ' +
  'transition-[width] duration-(--duration-base) ease-soft motion-reduce:transition-none';
const TOGGLE_CLASS = 'flex items-center gap-3 h-10 px-2 rounded-button text-on-primary-muted hover:bg-on-primary/10 hover:text-on-primary overflow-hidden transition-colors duration-(--duration-fast) motion-reduce:transition-none';

export function Sidebar() {
  const pathname = usePathname();
  const sidebar = useSidebarOpen();
  const selectEntry = useSidebarSelect(sidebar.close);
  const toggleLabel = sidebar.isOpen ? CLOSE_LABEL : OPEN_LABEL;

  return (
    <nav ref={sidebar.navRef} aria-label="Điều hướng chính" data-open={sidebar.isOpen} className={NAV_CLASS}>
      <button type="button" onClick={sidebar.toggle} aria-label={toggleLabel} aria-expanded={sidebar.isOpen} className={TOGGLE_CLASS}>
        <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d={MENU_ICON_PATH} />
        </svg>
      </button>
      {SIDEBAR_ENTRIES.map((entry) => {
        const isActive = isActivePath(pathname, entry.href);
        return <SidebarItem key={entry.href} href={entry.href} label={entry.label} iconPath={entry.iconPath} isActive={isActive} onSelect={(event) => selectEntry(event, entry.href, isActive)} />;
      })}
    </nav>
  );
}
