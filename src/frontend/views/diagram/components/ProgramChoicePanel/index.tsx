'use client';

interface ProgramChoicePanelProps {
  programs: string[];
  isReading: boolean;
  elapsedSeconds: number;
  errorText: string | null;
  onChoose: (program: string) => void;
  onCancel: () => void;
}

const BUTTON_CLASS = 'h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition disabled:opacity-50';
const PRIMARY_BUTTON_CLASS = 'min-h-10 px-4 py-2 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold text-left transition disabled:opacity-50';

export function ProgramChoicePanel(props: ProgramChoicePanelProps) {
  return (
    <section className="rounded-card border border-border bg-surface p-4 sm:p-6 space-y-4 shadow-card" aria-live="polite">
      <div className="space-y-1">
        <p className="font-semibold text-text">Tài liệu có {props.programs.length} chương trình, chọn chương trình muốn vẽ</p>
        <p className="text-sm text-text-muted">Chọn một tên bên dưới, hệ thống đọc lại đúng chương trình đó và không trừ thêm lượt.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {props.programs.map((program) => (
          <button key={program} type="button" disabled={props.isReading} onClick={() => props.onChoose(program)} className={PRIMARY_BUTTON_CLASS}>
            {program}
          </button>
        ))}
      </div>
      {props.isReading && <p className="text-sm text-text">Đang đọc chương trình đã chọn… {props.elapsedSeconds} giây</p>}
      {props.errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {props.errorText}
        </p>
      )}
      <button type="button" onClick={props.onCancel} disabled={props.isReading} className={BUTTON_CLASS}>
        Chọn lại trang khác
      </button>
    </section>
  );
}
