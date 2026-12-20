'use client';

import type { PointerEvent } from 'react';
import type { CurriculumData } from '~/shared/types/extraction';
import type { StatusByCode } from '~/frontend/types/progress';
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

  const handleCanvasPress = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const hitCell = target.closest('[data-course-code]');
    if (hitCell) return;
    active.handleBackgroundPress(event.pointerType);
  };

  return (
    <section className="space-y-3">
      {programText && <p className="text-sm font-semibold text-text">{programText}</p>}
      <DiagramLegend />
      <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
        <div ref={diagram.canvasRef} className="relative w-max min-w-full p-4 flex gap-12 items-start" onPointerDown={handleCanvasPress}>
          {curriculum.semesters.map((semester) => (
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
