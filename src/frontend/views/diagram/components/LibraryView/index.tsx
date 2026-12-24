'use client';

import type { LibraryProgram } from '~/frontend/types/diagram';
import type { StatusByCode } from '~/frontend/types/progress';
import { CourseNotes } from '~/frontend/views/diagram/components/CourseNotes';
import { CurriculumDiagram } from '~/frontend/views/diagram/components/CurriculumDiagram';
import { Icon } from '~/frontend/components/Icon';
import { ElectiveList } from '~/frontend/views/diagram/components/ElectiveList';
import { LIBRARY_CONDITIONS_TITLE, LIBRARY_DISCLAIMER, LIBRARY_NOTES_TITLE } from '~/frontend/views/diagram/constants';
import { useProgramElectives } from '~/frontend/views/diagram/hooks/useProgramElectives';
import { listCourseNotes } from '~/frontend/views/diagram/helpers';

interface LibraryViewProps {
  program: LibraryProgram;
  source: string;
  statuses: StatusByCode;
  onBack: () => void;
}

export function LibraryView({ program, source, statuses, onBack }: LibraryViewProps) {
  const picks = useProgramElectives(program);
  const notes = listCourseNotes(picks.curriculum);
  const notedElectives = (program.electives ?? []).filter((elective) => elective.note);
  const electiveNotes = notedElectives.map((elective) => `${elective.code}: ${elective.note}`).filter((note) => !notes.includes(note));

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="h-10 pl-3 pr-4 inline-flex items-center gap-2 rounded-full border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
        <Icon name="arrowLeft" />
        Chọn ngành khác
      </button>
      <CurriculumDiagram curriculum={picks.curriculum} statuses={statuses} searchExtras={picks.unpickedCourses} />
      {picks.groups.map((group) => (
        <ElectiveList key={group.title} group={group} onToggle={picks.toggleElective} />
      ))}
      <CourseNotes title={LIBRARY_CONDITIONS_TITLE} notes={program.conditions} />
      <CourseNotes title={LIBRARY_NOTES_TITLE} notes={[...notes, ...electiveNotes]} />
      <p className="text-xs text-text-muted">
        Nguồn: {source}. {LIBRARY_DISCLAIMER}
      </p>
    </div>
  );
}
