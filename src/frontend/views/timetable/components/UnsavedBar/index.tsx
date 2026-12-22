import { UNPLACED_SAVE_NOTE, UNSAVED_TEXT } from '~/frontend/views/timetable/constants';

interface UnsavedBarProps {
  isSaving: boolean;
  isAskingDiscard: boolean;
  unplacedCount: number;
  errorText: string | null;
  onSave: () => void;
  onAskDiscard: () => void;
  onConfirmDiscard: () => void;
  onCancelDiscard: () => void;
}

export function UnsavedBar(props: UnsavedBarProps) {
  return (
    <div className="rounded-card border-2 border-accent bg-accent-soft p-4 space-y-2 shadow-card" role="status">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold text-text">{UNSAVED_TEXT}</p>
        {!props.isAskingDiscard && (
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={props.isSaving} onClick={props.onSave} className="h-10 px-4 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold transition disabled:opacity-50">
              {props.isSaving ? 'Đang lưu…' : 'Lưu lịch'}
            </button>
            <button type="button" disabled={props.isSaving} onClick={props.onAskDiscard} className="h-10 px-4 rounded-button border border-border-strong bg-surface text-sm font-semibold text-text hover:bg-surface-muted transition disabled:opacity-50">
              Bỏ thay đổi
            </button>
          </div>
        )}
        {props.isAskingDiscard && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-text">Bỏ hết thay đổi chưa lưu?</span>
            <button type="button" onClick={props.onConfirmDiscard} className="h-10 px-4 rounded-button bg-danger text-on-primary text-sm font-semibold transition">
              Bỏ thay đổi
            </button>
            <button type="button" onClick={props.onCancelDiscard} className="h-10 px-4 rounded-button border border-border-strong bg-surface text-sm font-semibold text-text hover:bg-surface-muted transition">
              Giữ lại
            </button>
          </div>
        )}
      </div>
      {props.unplacedCount > 0 && <p className="text-sm text-text-muted">{UNPLACED_SAVE_NOTE}</p>}
      {props.errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {props.errorText}
        </p>
      )}
    </div>
  );
}
