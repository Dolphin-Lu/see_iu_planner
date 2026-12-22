interface CourseNotesProps {
  title: string;
  notes: string[];
}

export function CourseNotes({ title, notes }: CourseNotesProps) {
  if (notes.length === 0) return null;
  return (
    <section className="rounded-card border border-border bg-surface p-4 space-y-2 shadow-card">
      <h2 className="text-sm font-semibold text-text">{title}</h2>
      <ul className="space-y-1 text-sm text-text-muted">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}
