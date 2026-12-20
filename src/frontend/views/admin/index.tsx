'use client';

import { AdminModal } from './components/AdminModal';
import { useAdminPage } from './hooks';

export function AdminView() {
  const page = useAdminPage();

  if (!page.isReady) return <div className="flex-1 bg-bg" />;

  return <AdminModal admin={page.admin} />;
}
