'use client';

import { MessageText, Modal } from '~/frontend/components/ui';
import { MODAL_CLOSE_BUTTON_CLASS, MODAL_HEADER_CLASS, MODAL_PANEL_CLASS } from '~/frontend/constants';
import { useEscapeToClose } from '~/frontend/hooks';
import type { UseAdminResult } from '~/frontend/views/admin/hooks';
import { createEnterHandler } from '~/frontend/utils';

interface AdminModalProps {
  admin: UseAdminResult;
}

export function AdminModal({ admin }: AdminModalProps) {
  const stats = admin.stats;
  const statsHiddenClass = stats ? '' : 'hidden ';
  const statsClassName = `${statsHiddenClass}bg-surface-muted border border-border rounded-cell p-3 text-xs space-y-1`;
  const totalUsers = stats ? stats.totalUsers : 0;
  const userListText = stats ? stats.userListText : '';
  const accounts = stats ? stats.accounts : [];

  const resetOnEnter = createEnterHandler(admin.submitReset);

  useEscapeToClose(admin.isOpen, admin.close);

  return (
    <Modal id="adminModal" isOpen={admin.isOpen} panelClassName={MODAL_PANEL_CLASS}>
      <div className={MODAL_HEADER_CLASS}>
        <h3 className="text-base font-bold">Quản trị hệ thống (Admin)</h3>
        <button id="closeAdminModalBtn" onClick={admin.close} className={MODAL_CLOSE_BUTTON_CLASS}>
          ✕
        </button>
      </div>
      <div className="p-6 space-y-4 text-sm">
        <button id="adminLoadStatsBtn" onClick={admin.loadStats} className="w-full px-3 py-2 rounded-cell text-xs font-semibold bg-primary text-on-primary">
          Xem thống kê
        </button>
        <div id="adminStatsBox" className={statsClassName}>
          <p>
            <strong>Tổng số sinh viên đã đăng ký:</strong> <span id="adminTotalUsers">{totalUsers}</span>
          </p>
          <p id="adminUserList" className="text-text-muted break-words">
            {userListText}
          </p>
          <div id="adminAccountList" className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-text-muted">
                  <th className="py-1 pr-2 font-semibold">MSSV</th>
                  <th className="py-1 pr-2 font-semibold">Vai trò</th>
                  <th className="py-1 pr-2 font-semibold">Tạo lúc</th>
                  <th className="py-1 font-semibold">Cập nhật</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.studentId} className="border-t border-border">
                    <td className="py-1 pr-2 font-semibold">{account.studentId}</td>
                    <td className="py-1 pr-2">{account.roleText}</td>
                    <td className="py-1 pr-2 whitespace-nowrap">{account.createdAtText}</td>
                    <td className="py-1 whitespace-nowrap">{account.updatedAtText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
            className="w-full px-3 py-2 text-xs rounded-cell border border-border-strong uppercase"
          />
          <input
            id="adminResetPw"
            type="password"
            placeholder="Mật khẩu mới (>= 4 ký tự)"
            value={admin.resetPassword}
            onChange={(event) => admin.setResetPassword(event.target.value)}
            onKeyDown={resetOnEnter}
            className="w-full px-3 py-2 text-xs rounded-cell border border-border-strong"
          />
          <button id="adminResetBtn" onClick={admin.submitReset} className="w-full py-2 rounded-cell text-xs font-semibold bg-danger hover:opacity-90 text-on-primary">
            Xác nhận Reset mật khẩu
          </button>
        </div>
        <MessageText id="adminMsg" message={admin.message} />
      </div>
    </Modal>
  );
}
