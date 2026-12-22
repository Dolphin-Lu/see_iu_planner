interface TermChoicePanelProps {
  currentTerm: string;
  newTerm: string;
  onMerge: () => void;
  onStartNew: () => void;
  onCancel: () => void;
}

export function TermChoicePanel(props: TermChoicePanelProps) {
  return (
    <section className="rounded-card border border-border bg-surface p-6 space-y-4 shadow-card">
      <h2 className="text-lg font-bold text-text">Khác học kỳ / năm học</h2>
      <p className="text-sm text-text-muted">
        Lịch hiện tại là <span className="font-semibold text-text">{props.currentTerm}</span>, còn thông tin vừa đọc là <span className="font-semibold text-text">{props.newTerm}</span>.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={props.onMerge} className="h-10 px-4 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold transition">
          Gộp vào lịch hiện tại
        </button>
        <button type="button" onClick={props.onStartNew} className="h-10 px-4 rounded-button border border-danger-border text-danger text-sm font-semibold hover:bg-danger-soft transition">
          Bắt đầu lịch mới (bỏ lịch cũ)
        </button>
        <button type="button" onClick={props.onCancel} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
          Hủy
        </button>
      </div>
    </section>
  );
}
