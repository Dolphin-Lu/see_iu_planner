'use client';

import { useRef } from 'react';
import type { PointerEvent } from 'react';
import type { CurriculumCourse, CurriculumData } from '~/shared/types/extraction';
import { COURSE_CATEGORIES } from '~/shared/types/extraction';
import type { StatusByCode } from '~/frontend/types/progress';
import { sortSemestersByOrder } from '~/frontend/utils';
import { NO_RELATION_TEXT, SHOW_ALL_LINKS_LABEL } from '~/frontend/views/diagram/constants';
import { hasCourseLinks, hasPreviousLinks } from '~/frontend/views/diagram/helpers';
import { useCurriculumDiagram } from '~/frontend/views/diagram/hooks/useCurriculumDiagram';
import { useDragScroll } from '~/frontend/views/diagram/hooks/useDragScroll';
import { ArrowLayer } from '~/frontend/views/diagram/components/ArrowLayer';
import { CourseSearch } from '~/frontend/views/diagram/components/CourseSearch';
import { FocusSummary } from '~/frontend/views/diagram/components/FocusSummary';
import { DiagramLegend } from '~/frontend/views/diagram/components/DiagramLegend';
import { SemesterColumn } from '~/frontend/views/diagram/components/SemesterColumn';

interface CurriculumDiagramProps {
  curriculum: CurriculumData;
  statuses: StatusByCode;
  // Môn không nằm trên sơ đồ nhưng vẫn tìm được (môn tự chọn chưa chọn).
  searchExtras?: CurriculumCourse[];
}

const NO_EXTRAS: CurriculumCourse[] = [];

export function CurriculumDiagram({ curriculum, statuses, searchExtras = NO_EXTRAS }: CurriculumDiagramProps) {
  const diagram = useCurriculumDiagram(curriculum, searchExtras);
  const active = diagram.active;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const drag = useDragScroll(scrollerRef);
  const cursorClass = drag.isDragging ? 'cursor-grabbing' : 'cursor-grab';
  const programText = [curriculum.program, curriculum.cohort].filter(Boolean).join(' • ');
  const hasLinks = hasCourseLinks(diagram.allRelations);
  const hasPrevious = hasPreviousLinks(diagram.allRelations);
  const orderedSemesters = sortSemestersByOrder(diagram.shown.semesters);
  const focusCode = diagram.focusCode;
  const usedCategories = curriculum.semesters.flatMap((semester) => semester.courses.map((course) => course.category));
  const categories = COURSE_CATEGORIES.filter((category) => category !== 'other' && usedCategories.includes(category));

  const handleCanvasPress = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const hitCell = target.closest('[data-course-code]');
    if (hitCell) return;
    active.handleBackgroundPress(event.pointerType);
    drag.startDrag(event);
  };

  return (
    <section className="space-y-3">
      {programText && <h2 className="text-xl font-bold text-text">{programText}</h2>}
      {!hasLinks && <p className="text-sm text-text-muted">{NO_RELATION_TEXT}</p>}
      <CourseSearch curriculum={diagram.searchable} focusCode={focusCode} onChoose={diagram.setSearchedCode} />
      {focusCode !== null && <FocusSummary curriculum={diagram.searchable} relations={diagram.allRelations} code={focusCode} onChoose={diagram.setSearchedCode} />}
      <DiagramLegend hasPrevious={hasPrevious} categories={categories} />
      {hasLinks && focusCode === null && (
        <label className="inline-flex items-center gap-2 h-10 text-sm text-text cursor-pointer">
          <input type="checkbox" checked={diagram.isShowingAll} onChange={(event) => diagram.setShowingAll(event.target.checked)} className="w-4 h-4 accent-primary" />
          {SHOW_ALL_LINKS_LABEL}
        </label>
      )}
      <div ref={scrollerRef} className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
        <div
          ref={diagram.canvasRef}
          className={`relative w-max min-w-full p-4 flex gap-28 items-start select-none ${cursorClass}`}
          onPointerDown={handleCanvasPress}
          onPointerMove={drag.moveDrag}
          onPointerUp={drag.endDrag}
          onPointerCancel={drag.endDrag}
          onLostPointerCapture={drag.endDrag}
        >
          {orderedSemesters.map((semester) => (
            <SemesterColumn
              key={semester.order}
              semester={semester}
              relations={diagram.relations}
              activeCode={active.activeCode}
              focusCode={focusCode}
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
