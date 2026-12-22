'use client';

import type { CurriculumCourse } from '~/shared/types/extraction';
import type { CellRole, CellStatus } from '~/frontend/types/diagram';
import { STATUS_MARKS } from '~/frontend/views/diagram/constants';
import { getCellClass } from '~/frontend/views/diagram/helpers';

interface CourseCellProps {
  cellId: string;
  course: CurriculumCourse;
  requisiteLines: string[];
  role: CellRole;
  status: CellStatus;
  onEnter: (code: string, pointerType: string) => void;
  onLeave: (pointerType: string) => void;
  onPress: (code: string, pointerType: string) => void;
}

function describeCellLabel(course: CurriculumCourse): string {
  if (course.isElectiveSlot) {
    return 'Tự chọn';
  }
  if (course.code === '') {
    return 'Không mã';
  }
  return course.code;
}

export function CourseCell({ cellId, course, requisiteLines, role, status, onEnter, onLeave, onPress }: CourseCellProps) {
  const isUncoded = course.isElectiveSlot || course.code === '';
  const category = isUncoded ? 'other' : course.category;
  const className = getCellClass(category, role, status);
  const mark = STATUS_MARKS[status];
  const hasMark = status !== 'none';
  const label = describeCellLabel(course);
  const baseTitle = `${label} - ${course.name} (${course.credits} tín chỉ)`;
  const title = hasMark ? `${baseTitle} - ${mark.label}` : baseTitle;
  const code = cellId;

  return (
    <button
      type="button"
      data-course-code={code}
      title={title}
      className={className}
      onPointerEnter={(event) => onEnter(code, event.pointerType)}
      onPointerLeave={(event) => onLeave(event.pointerType)}
      onPointerDown={(event) => onPress(code, event.pointerType)}
      onFocus={() => onEnter(code, 'mouse')}
      onBlur={() => onLeave('mouse')}
    >
      <span className="flex items-center justify-between gap-1 text-label font-bold">
        <span className="truncate">
          {hasMark && (
            <>
              <span aria-hidden="true" className={`${mark.className} mr-1`}>
                {mark.symbol}
              </span>
              <span className="sr-only">{mark.label}: </span>
            </>
          )}
          {label}
        </span>
        <span className="shrink-0">{course.credits} TC</span>
      </span>
      <span className="block text-xs leading-4 line-clamp-2 mt-0.5">{course.name}</span>
      {requisiteLines.map((line) => (
        <span key={line} className="block text-micro text-text-muted mt-1">
          {line}
        </span>
      ))}
    </button>
  );
}
