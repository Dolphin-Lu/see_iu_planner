'use client';

import { MessageText } from '~/components/ui/MessageText';
import { Modal } from '~/components/ui/Modal';
import { KeyboardShortcuts } from '~/lib/KeyboardShortcuts';
import { useEscapeToClose } from '~/lib/useEscapeToClose';
import type { UseAdminResult } from '../hooks/useAdmin';

const PANEL_CLASS = 'bg-surface rounded-2xl max-w-md w-full shadow-2xl border border-border overflow-hidden';

interface AdminModalProps {
  admin: UseAdminResult;
}

export function AdminModal({ admin }: AdminModalProps) {
  const stats = admin.stats;
  const statsHiddenClass = stats ? '' : 'hidden ';
  const statsClassName = `${statsHiddenClass}bg-surface-muted border border-border rounded-xl p-3 text-xs space-y-1`;
  const totalUsers = stats ? stats.totalUsers : 0;
  const userListText = stats ? stats.userListText : '';

  const loadStatsOnEnter = KeyboardShortcuts.onEnter(admin.loadStats);
  const resetOnEnter = KeyboardShortcuts.onEnter(admin.submitReset);

  useEscapeToClose(admin.isOpen, admin.close);

  return (
    <Modal id="adminModal" isOpen={admin.isOpen} panelClassName={PANEL_CLASS}>
      <div className="bg-primary text-on-primary px-6 py-4 flex items-center justify-between">
        <h3 className="text-base font-bold">Quản trị hệ thống (Admin)</h3>
        <button id="closeAdminModalBtn" onClick={admin.close} className="p-1 rounded-lg hover:bg-on-primary/10 text-on-primary-muted hover:text-on-primary">
          ✕
        </button>
      </div>
      <div className="p-6 space-y-4 text-sm">
        <div>
          <label className="block text-xs font-semibold text-text-muted mb-1">Mã Admin (ADMIN_SECRET)</label>
          <div className="flex gap-2">
            <input
              id="adminKeyInput"
              type="password"
              placeholder="Nhập mã Admin..."
              value={admin.adminKey}
              onChange={(event) => admin.setAdminKey(event.target.value)}
              onKeyDown={loadStatsOnEnter}
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-border-strong"
            />
            <button id="adminLoadStatsBtn" onClick={admin.loadStats} className="px-3 py-2 rounded-xl text-xs font-semibold bg-primary text-on-primary">
              Xem thống kê
            </button>
          </div>
        </div>
        <div id="adminStatsBox" className={statsClassName}>
          <p>
            <strong>Tổng số sinh viên đã đăng ký:</strong> <span id="adminTotalUsers">{totalUsers}</span>
          </p>
          <p id="adminUserList" className="text-text-muted break-words">
            {userListText}
          </p>
        </div>
        <div className="border-t border-border pt-3 space-y-2">
          <h4 className="text-xs font-bold text-text">Reset mật khẩu sinh viên quên</h4>
          <input
            id="adminResetId"
            type="text"
            placeholder="MSSV cần reset (vd: EEACIU24001)"
            value={admin.resetId}
            onChange={(event) => admin.setResetId(event.target.value)}
            onKeyDown={resetOnEnter}
            className="w-full px-3 py-2 text-xs rounded-xl border border-border-strong uppercase"
          />
          <input
            id="adminResetPw"
            type="password"
            placeholder="Mật khẩu mới (>= 4 ký tự)"
            value={admin.resetPassword}
            onChange={(event) => admin.setResetPassword(event.target.value)}
            onKeyDown={resetOnEnter}
            className="w-full px-3 py-2 text-xs rounded-xl border border-border-strong"
          />
          <button id="adminResetBtn" onClick={admin.submitReset} className="w-full py-2 rounded-xl text-xs font-semibold bg-danger hover:opacity-90 text-on-accent">
            Xác nhận Reset mật khẩu
          </button>
        </div>
        <MessageText id="adminMsg" message={admin.message} />
      </div>
    </Modal>
  );
}
