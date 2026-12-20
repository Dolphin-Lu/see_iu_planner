'use client';

import type { CurriculumSemester } from '~/shared/types/extraction';
import type { CourseRelations } from '~/frontend/types/diagram';
import type { StatusByCode } from '~/frontend/types/progress';
import { getCellRole, getCellStatus, groupSemesterCourses, sumSemesterCredits } from '~/frontend/views/diagram/helpers';
import { CourseCell } from '~/frontend/views/diagram/components/CourseCell';

interface SemesterColumnProps {
  semester: CurriculumSemester;
  relations: CourseRelations;
  activeCode: string | null;
  statuses: StatusByCode;
  onEnter: (code: string, pointerType: string) => void;
  onLeave: (pointerType: string) => void;
  onPress: (code: string, pointerType: string) => void;
}

export function SemesterColumn(props: SemesterColumnProps) {
  const { semester, relations, activeCode } = props;
  const items = groupSemesterCourses(semester.courses);
  const totalCredits = sumSemesterCredits(semester.courses);

  const renderCell = (courseIndex: number) => {
    const course = semester.courses[courseIndex];
    const role = getCellRole(relations, activeCode, course.code);
    const status = getCellStatus(props.statuses, course.code);
    return <CourseCell key={course.code} course={course} role={role} status={status} onEnter={props.onEnter} onLeave={props.onLeave} onPress={props.onPress} />;
  };

  return (
    <div className="w-44 shrink-0 flex flex-col gap-3">
      <div className="text-center">
        <p className="text-sm font-bold text-text">Học kỳ {semester.order}</p>
        <p className="text-xs text-text-muted">{totalCredits} tín chỉ</p>
      </div>
      {items.map((item) => {
        if (item.type === 'single') {
          return renderCell(item.courseIndex);
        }
        return (
          <div key={`group-${item.label}`} className="rounded-cell border border-dashed border-border-strong p-2 flex flex-col gap-2">
            <p className="text-micro font-semibold uppercase text-text-muted">{item.label}</p>
            {item.courseIndexes.map(renderCell)}
          </div>
        );
      })}
    </div>
  );
}
