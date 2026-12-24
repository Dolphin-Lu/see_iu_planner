'use client';

import { CourseCard } from '~/frontend/components/CourseCard';
import type { CourseStatusFilter, ResolvedCourse, Semester } from '~/frontend/types/course';
import { getCourseStatus, getSlotPool, getSlotSelection, isGeneralSlot, matchesCourseFilter, resolveSemester, sumCredits } from '~/frontend/utils';
import type { YearChoice } from '~/frontend/views/dashboard/hooks/useYearTabs';
import { getSemesterAnchor, readSemesterYear, sumPassedCredits } from '~/frontend/views/dashboard/helpers';
import { SemesterColumn } from '~/frontend/views/dashboard/components/SemesterColumn';

interface CurriculumGridProps {
  semesters: Semester[];
  major: string;
  statuses: Record<string, string>;
  selections: Record<string, string>;
  filter: CourseStatusFilter;
  search: string;
  activeYear: YearChoice;
  onSetStatus: (code: string, status: string) => void;
  onElectiveChange: (slotCode: string, selectedCode: string) => void;
  onOpenDetail: (code: string) => void;
}

export function CurriculumGrid({
  semesters,
  major,
  statuses,
  selections,
  filter,
  search,
  activeYear,
  onSetStatus,
  onElectiveChange,
  onOpenDetail,
}: CurriculumGridProps) {
  const renderCard = (course: ResolvedCourse) => {
    const info = getCourseStatus(course, statuses);
    const slotCode = course.slotCode || '';
    const cardKey = course.isSlot ? slotCode : course.code;
    const electivePool = course.isSlot ? getSlotPool(major, slotCode) : [];
    return (
      <li key={cardKey}>
        <CourseCard
          course={course}
          info={info}
          statuses={statuses}
          electivePool={electivePool}
          selectedElective={getSlotSelection(selections, slotCode)}
          isGeneralSlot={isGeneralSlot(slotCode)}
          onSetStatus={onSetStatus}
          onElectiveChange={onElectiveChange}
          onOpenDetail={onOpenDetail}
        />
      </li>
    );
  };

  const renderSemester = (semester: Semester, index: number) => {
    const isOtherYear = activeYear !== 'all' && readSemesterYear(semester.semester) !== activeYear;
    if (isOtherYear) return null;
    const resolvedCourses = resolveSemester(semester, major, selections);
    const semesterCredits = sumCredits(resolvedCourses);
    const visibleCourses = resolvedCourses.filter((course) => {
      const info = getCourseStatus(course, statuses);
      return matchesCourseFilter(course, info.status, filter, search);
    });
    if (visibleCourses.length === 0) return null;
    return (
      <SemesterColumn key={semester.semester} anchor={getSemesterAnchor(index)} title={semester.semester} credits={semesterCredits} passedCredits={sumPassedCredits(resolvedCourses, statuses)}>
        {visibleCourses.map(renderCard)}
      </SemesterColumn>
    );
  };

  const renderedSemesters = semesters.map(renderSemester);
  const hasAnySemester = renderedSemesters.some((item) => item !== null);

  return (
    <section id="curriculumContainer" className="grid gap-x-6 gap-y-8 lg:grid-cols-2 items-start">
      {hasAnySemester ? (
        renderedSemesters
      ) : (
        <div className="bg-surface rounded-card border border-border p-12 text-center lg:col-span-2">
          <p className="text-text-muted font-medium">Không tìm thấy môn học phù hợp với bộ lọc hiện tại.</p>
        </div>
      )}
    </section>
  );
}
