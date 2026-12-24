interface CourseNotesProps {
  title: string;
  notes: string[];
}

// Mặc định gập lại cho gọn, bấm tiêu đề để mở.
export function CourseNotes({ title, notes }: CourseNotesProps) {
  if (notes.length === 0) return null;
  return (
    <details className="rounded-card border border-border bg-surface px-4 shadow-card">
      <summary className="py-3 text-sm font-semibold text-text cursor-pointer">
        {title} ({notes.length})
      </summary>
      <ul className="pb-4 space-y-1 text-sm text-text-muted">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </details>
  );
}
