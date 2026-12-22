import type { SessionCardInfo } from '~/frontend/types/timetable';

interface SessionActionsProps {
  info: SessionCardInfo;
  isAsking: boolean;
  onAskRemove: () => void;
  onConfirmRemove: () => void;
  onCancel: () => void;
}

export function SessionActions(props: SessionActionsProps) {
  const info = props.info;
  const detail = `${info.dayText}, ${info.periodText}`;

  return (
    <div className="rounded-card border border-border bg-surface p-4 flex flex-wrap items-center justify-between gap-3 shadow-card">
      <div className="min-w-0">
        <p className="font-semibold text-text">
          {info.courseCode} · {info.courseName}
        </p>
        <p className="text-xs text-text-muted">{detail}</p>
      </div>
      {!props.isAsking && (
        <div className="flex gap-2">
          <button type="button" onClick={props.onAskRemove} className="h-10 px-4 rounded-button border border-danger-border text-danger text-sm font-semibold hover:bg-danger-soft transition">
            Xóa khỏi lịch
          </button>
          <button type="button" onClick={props.onCancel} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
            Đóng
          </button>
        </div>
      )}
      {props.isAsking && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-text">Xóa buổi này khỏi lịch?</span>
          <button type="button" onClick={props.onConfirmRemove} className="h-10 px-4 rounded-button bg-danger text-on-primary text-sm font-semibold transition">
            Xóa luôn
          </button>
          <button type="button" onClick={props.onCancel} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
            Hủy
          </button>
        </div>
      )}
    </div>
  );
}
