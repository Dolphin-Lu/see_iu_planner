'use client';

import { OptionTiles } from '~/frontend/views/diagram/components/OptionTiles';
import { FACULTY_ICONS } from '~/frontend/views/diagram/constants';
import type { UseCurriculumLibraryResult } from '~/frontend/views/diagram/hooks';

interface LibraryPanelProps {
  library: UseCurriculumLibraryResult;
  isDisabled: boolean;
}

export function LibraryPanel({ library, isDisabled }: LibraryPanelProps) {
  const selection = library.selection;
  const hasTracks = library.trackOptions.length > 0;
  const buttonText = library.isLoading ? 'Đang tải…' : 'Xem sơ đồ';

  return (
    <section className="space-y-6">
      <OptionTiles name="libraryFaculty" legend="Bạn học khoa nào?" value={selection.facultyId} options={library.facultyOptions} icons={FACULTY_ICONS} onChange={library.selectFaculty} />
      <OptionTiles name="libraryMajor" legend="Ngành" value={selection.major} options={library.majorOptions} onChange={library.selectMajor} />
      {hasTracks && <OptionTiles name="libraryTrack" legend={library.faculty.trackLabel} value={selection.track ?? ''} options={library.trackOptions} onChange={library.selectTrack} />}
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={library.open} disabled={isDisabled || library.isLoading} className="h-12 px-6 inline-flex items-center gap-2 rounded-full bg-accent hover:bg-accent-hover text-on-accent text-base font-bold transition disabled:opacity-50">
          {buttonText}
        </button>
        <p className="text-xs text-text-muted">Theo {library.faculty.source}</p>
      </div>
      {library.errorText && (
        <p role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2">
          {library.errorText}
        </p>
      )}
    </section>
  );
}
