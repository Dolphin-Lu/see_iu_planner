'use client';

import type { CurriculumSemester } from '~/shared/types/extraction';
import type { CourseRelations } from '~/frontend/types/diagram';
import type { StatusByCode } from '~/frontend/types/progress';
import { describeRequisites, describeSemester, getCellRole, getCellStatus, groupSemesterCourses, listOutsideRequisites, sumSemesterCredits } from '~/frontend/views/diagram/helpers';
import { CourseCell } from '~/frontend/views/diagram/components/CourseCell';

interface SemesterColumnProps {
  semester: CurriculumSemester;
  relations: CourseRelations;
  activeCode: string | null;
  focusCode: string | null;
  statuses: StatusByCode;
  onEnter: (code: string, pointerType: string) => void;
  onLeave: (pointerType: string) => void;
  onPress: (code: string, pointerType: string) => void;
}

export function SemesterColumn(props: SemesterColumnProps) {
  const { semester, relations, activeCode, focusCode } = props;
  const items = groupSemesterCourses(semester.courses);
  const totalCredits = sumSemesterCredits(semester.courses);

  const renderCell = (courseIndex: number) => {
    const course = semester.courses[courseIndex];
    const isUncoded = course.isElectiveSlot || (course.hasNoCode && course.code === '');
    const cellId = isUncoded ? `slot-${semester.order}-${courseIndex}` : course.code;
    const role = getCellRole(relations, activeCode, focusCode, cellId);
    const status = getCellStatus(props.statuses, cellId);
    const relation = relations[cellId];
    const requisiteLines = describeRequisites(course, relation);
    const outsideLines = focusCode === null ? listOutsideRequisites(course, relation) : [];
    const neighborCodes = [semester.courses[courseIndex - 1]?.code, semester.courses[courseIndex + 1]?.code];
    const hasFarPair = relation !== undefined && relation.corequisites.some((code) => !neighborCodes.includes(code));
    const needCount = relation ? relation.prerequisites.length + relation.previousCourses.length : 0;
    return <CourseCell key={cellId} cellId={cellId} course={course} requisiteLines={requisiteLines} outsideLines={outsideLines} needCount={needCount} hasFarPair={hasFarPair} role={role} status={status} onEnter={props.onEnter} onLeave={props.onLeave} onPress={props.onPress} />;
  };

  const heading = describeSemester(semester);
  const stageText = heading.stage ? `${heading.stage} · ` : '';

  return (
    <div className="w-56 shrink-0 flex flex-col gap-6">
      <div className="text-center">
        <p className="rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-on-primary">{heading.title}</p>
        {focusCode === null && <p className="mt-1 text-xs text-text-muted">{stageText}{totalCredits} tín chỉ</p>}
      </div>
      {items.map((item) => {
        if (item.type === 'single') {
          return renderCell(item.courseIndex);
        }
        return (
          <div key={`group-${item.label}`} className="rounded-card border border-dashed border-border-strong p-2 flex flex-col gap-2">
            <p className="text-micro font-semibold uppercase text-text-muted">{item.label}</p>
            {item.courseIndexes.map(renderCell)}
          </div>
        );
      })}
    </div>
  );
}
