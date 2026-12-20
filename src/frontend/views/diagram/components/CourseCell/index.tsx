'use client';

import type { CurriculumCourse } from '~/shared/types/extraction';
import type { CellRole, CellStatus } from '~/frontend/types/diagram';
import { STATUS_MARKS } from '~/frontend/views/diagram/constants';
import { getCellClass } from '~/frontend/views/diagram/helpers';

interface CourseCellProps {
  course: CurriculumCourse;
  role: CellRole;
  status: CellStatus;
  onEnter: (code: string, pointerType: string) => void;
  onLeave: (pointerType: string) => void;
  onPress: (code: string, pointerType: string) => void;
}

export function CourseCell({ course, role, status, onEnter, onLeave, onPress }: CourseCellProps) {
  const className = getCellClass(course.category, role, status);
  const mark = STATUS_MARKS[status];
  const hasMark = status !== 'none';
  const baseTitle = `${course.code} - ${course.name} (${course.credits} tín chỉ)`;
  const title = hasMark ? `${baseTitle} - ${mark.label}` : baseTitle;
  const code = course.code;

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
          {code}
        </span>
        <span className="shrink-0">{course.credits} TC</span>
      </span>
      <span className="block text-xs leading-4 line-clamp-2 mt-0.5">{course.name}</span>
    </button>
  );
}
