'use client';

import type { LibraryProgram } from '~/frontend/types/diagram';
import type { StatusByCode } from '~/frontend/types/progress';
import { CourseNotes } from '~/frontend/views/diagram/components/CourseNotes';
import { CurriculumDiagram } from '~/frontend/views/diagram/components/CurriculumDiagram';
import { LIBRARY_CONDITIONS_TITLE, LIBRARY_DISCLAIMER, LIBRARY_NOTES_TITLE } from '~/frontend/views/diagram/constants';
import { listCourseNotes } from '~/frontend/views/diagram/helpers';

interface LibraryViewProps {
  program: LibraryProgram;
  source: string;
  statuses: StatusByCode;
  onBack: () => void;
}

export function LibraryView({ program, source, statuses, onBack }: LibraryViewProps) {
  const notes = listCourseNotes(program.curriculum);

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
        Chọn ngành khác
      </button>
      <div className="space-y-1">
        <p className="text-sm text-text-muted">Nguồn: {source}</p>
        <p className="text-sm text-text-muted">{LIBRARY_DISCLAIMER}</p>
      </div>
      <CourseNotes title={LIBRARY_CONDITIONS_TITLE} notes={program.conditions} />
      <CurriculumDiagram curriculum={program.curriculum} statuses={statuses} />
      <CourseNotes title={LIBRARY_NOTES_TITLE} notes={notes} />
    </div>
  );
}
