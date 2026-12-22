'use client';

import type { SelectOption } from '~/frontend/types/diagram';
import type { UseCurriculumLibraryResult } from '~/frontend/views/diagram/hooks';

interface LibraryPanelProps {
  library: UseCurriculumLibraryResult;
  isDisabled: boolean;
}

interface LibrarySelectProps {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

const SELECT_CLASS = 'h-10 w-full px-3 text-sm rounded-cell border border-border-strong bg-surface text-text focus:outline-none focus:ring-2 focus:ring-accent';

function LibrarySelect({ id, label, value, options, onChange }: LibrarySelectProps) {
  return (
    <div className="space-y-1 min-w-0">
      <label htmlFor={id} className="block text-sm font-semibold text-text">
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={SELECT_CLASS}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function LibraryPanel({ library, isDisabled }: LibraryPanelProps) {
  const selection = library.selection;
  const hasTracks = library.trackOptions.length > 0;
  const buttonText = library.isLoading ? 'Đang tải…' : 'Xem sơ đồ';

  return (
    <section className="rounded-card border border-border bg-surface p-4 sm:p-6 space-y-4 shadow-card">
      <h2 className="font-semibold text-text">Chọn ngành để xem sơ đồ</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <LibrarySelect id="libraryFaculty" label="Khoa" value={selection.facultyId} options={library.facultyOptions} onChange={library.selectFaculty} />
        <LibrarySelect id="libraryMajor" label="Ngành" value={selection.major} options={library.majorOptions} onChange={library.selectMajor} />
        {hasTracks && <LibrarySelect id="libraryTrack" label={library.faculty.trackLabel} value={selection.track ?? ''} options={library.trackOptions} onChange={library.selectTrack} />}
      </div>
      <p className="text-xs text-text-muted">Nguồn: {library.faculty.source}</p>
      <button type="button" onClick={library.open} disabled={isDisabled || library.isLoading} className="h-10 px-4 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-sm font-semibold transition disabled:opacity-50">
        {buttonText}
      </button>
      {library.errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {library.errorText}
        </p>
      )}
    </section>
  );
}
