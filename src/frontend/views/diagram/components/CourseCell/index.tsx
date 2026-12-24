'use client';

import type { CurriculumCourse } from '~/shared/types/extraction';
import type { CellRole, CellStatus } from '~/frontend/types/diagram';
import { STATUS_MARKS } from '~/frontend/views/diagram/constants';
import { CourseBadge } from '~/frontend/views/diagram/components/CourseBadge';
import { Icon } from '~/frontend/components/Icon';
import { getCellClass } from '~/frontend/views/diagram/helpers';

interface CourseCellProps {
  cellId: string;
  course: CurriculumCourse;
  requisiteLines: string[];
  outsideLines: string[];
  needCount: number;
  // Có môn song hành nằm xa (nằm sát thì đã có nhãn SH nối hai ô).
  hasFarPair: boolean;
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

export function CourseCell({ cellId, course, requisiteLines, outsideLines, needCount, hasFarPair, role, status, onEnter, onLeave, onPress }: CourseCellProps) {
  const isUncoded = course.isElectiveSlot || course.code === '';
  const category = isUncoded ? 'other' : course.category;
  const className = getCellClass(category, role, status);
  const mark = STATUS_MARKS[status];
  const hasMark = status !== 'none';
  const label = describeCellLabel(course);
  const baseTitle = `${label} - ${course.name} (${course.credits} tín chỉ)`;
  const statusTitle = hasMark ? `${baseTitle} - ${mark.label}` : baseTitle;
  const title = [statusTitle, ...requisiteLines].join('\n');
  const code = cellId;

  return (
    <button
      type="button"
      data-course-code={code}
      title={title}
      className={`${className} cursor-pointer`}
      onPointerEnter={(event) => onEnter(code, event.pointerType)}
      onPointerLeave={(event) => onLeave(event.pointerType)}
      onPointerDown={(event) => onPress(code, event.pointerType)}
      onFocus={() => onEnter(code, 'mouse')}
      onBlur={() => onLeave('mouse')}
    >
      <CourseBadge code={isUncoded ? '' : course.code} name={course.name} category={category} status={status} />
      <span className="min-w-0 flex-1">
        {hasMark && <span className="sr-only">{mark.label}: </span>}
        <span className="block text-xs font-semibold leading-4 line-clamp-2">{course.name}</span>
        <span className="flex items-center gap-2 text-micro text-text-muted">
          <span className="truncate">
            {label} · {course.credits} TC
          </span>
          {needCount > 0 && (
            <span className="shrink-0 flex items-center gap-0.5 text-info font-semibold">
              <Icon name="lock" className="w-3 h-3" />
              {needCount}
            </span>
          )}
          {hasFarPair && <Icon name="link" className="w-3 h-3 text-corequisite" />}
        </span>
        {outsideLines.map((line) => (
          <span key={line} className="block text-micro text-text-muted">
            {line}
          </span>
        ))}
      </span>
    </button>
  );
}
