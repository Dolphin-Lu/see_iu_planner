'use client';

import type { PointerEvent } from 'react';
import type { CurriculumData } from '~/shared/types/extraction';
import type { StatusByCode } from '~/frontend/types/progress';
import { sortSemestersByOrder } from '~/frontend/utils';
import { NO_RELATION_TEXT, SHOW_ALL_LINKS_LABEL } from '~/frontend/views/diagram/constants';
import { hasCourseLinks } from '~/frontend/views/diagram/helpers';
import { useCurriculumDiagram } from '~/frontend/views/diagram/hooks/useCurriculumDiagram';
import { ArrowLayer } from '~/frontend/views/diagram/components/ArrowLayer';
import { DiagramLegend } from '~/frontend/views/diagram/components/DiagramLegend';
import { SemesterColumn } from '~/frontend/views/diagram/components/SemesterColumn';

interface CurriculumDiagramProps {
  curriculum: CurriculumData;
  statuses: StatusByCode;
}

export function CurriculumDiagram({ curriculum, statuses }: CurriculumDiagramProps) {
  const diagram = useCurriculumDiagram(curriculum);
  const active = diagram.active;
  const programText = [curriculum.program, curriculum.cohort].filter(Boolean).join(' • ');
  const hasLinks = hasCourseLinks(diagram.relations);
  const orderedSemesters = sortSemestersByOrder(curriculum.semesters);

  const handleCanvasPress = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const hitCell = target.closest('[data-course-code]');
    if (hitCell) return;
    active.handleBackgroundPress(event.pointerType);
  };

  return (
    <section className="space-y-3">
      {programText && <p className="text-sm font-semibold text-text">{programText}</p>}
      {!hasLinks && <p className="text-sm text-text-muted">{NO_RELATION_TEXT}</p>}
      <DiagramLegend />
      {hasLinks && (
        <label className="inline-flex items-center gap-2 h-10 text-sm text-text cursor-pointer">
          <input type="checkbox" checked={diagram.isShowingAll} onChange={(event) => diagram.setShowingAll(event.target.checked)} className="w-4 h-4 accent-primary" />
          {SHOW_ALL_LINKS_LABEL}
        </label>
      )}
      <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
        <div ref={diagram.canvasRef} className="relative w-max min-w-full p-4 flex gap-16 items-start" onPointerDown={handleCanvasPress}>
          {orderedSemesters.map((semester) => (
            <SemesterColumn
              key={semester.order}
              semester={semester}
              relations={diagram.relations}
              activeCode={active.activeCode}
              statuses={statuses}
              onEnter={active.handleEnter}
              onLeave={active.handleLeave}
              onPress={active.handlePress}
            />
          ))}
          <ArrowLayer arrows={diagram.arrows} />
        </div>
      </div>
    </section>
  );
}
