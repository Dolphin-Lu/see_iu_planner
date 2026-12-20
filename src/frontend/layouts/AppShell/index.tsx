'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useSessionBootstrap } from '~/frontend/hooks';
import { useAuthStore, useProgressStore } from '~/frontend/store';
import { Sidebar } from '~/frontend/layouts/SidebarLayout/components/Sidebar';
import { isSignedIn } from '~/frontend/utils';
import { shouldShowRail } from './helpers/shouldShowRail';

interface AppShellProps {
  children: ReactNode;
}

const CONTENT_BASE_CLASS = 'flex-1 flex flex-col min-w-0 landing-fade-in';
const RAIL_MARGIN_CLASS = 'pl-(--sidebar-rail-width)';

// Khung duy nhất của app: sidebar nằm ngoài nội dung nên sống xuyên các trang, không bị dựng lại khi chuyển trang.
export function AppShell({ children }: AppShellProps) {
  useSessionBootstrap();
  const pathname = usePathname();
  const isReady = useAuthStore((state) => state.isReady);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const studentId = useProgressStore((state) => state.studentId);
  const signedIn = isReady && isSignedIn(studentId, isAuthenticated);
  const hasRail = shouldShowRail(pathname, signedIn);
  const marginClass = hasRail ? RAIL_MARGIN_CLASS : '';

  return (
    <>
      {hasRail && <Sidebar />}
      <div key={pathname} className={`${CONTENT_BASE_CLASS} ${marginClass}`}>
        {children}
      </div>
    </>
  );
}
