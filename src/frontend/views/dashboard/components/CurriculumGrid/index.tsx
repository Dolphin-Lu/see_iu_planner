'use client';

import { CourseCard } from '~/frontend/components/CourseCard';
import { Reveal } from '~/frontend/components/Reveal';
import type { CourseStatusFilter, ResolvedCourse, Semester } from '~/frontend/types/course';
import { getCourseStatus, getSlotPool, getSlotSelection, isGeneralSlot, matchesCourseFilter, resolveSemester, sumCredits } from '~/frontend/utils';
import { SemesterColumn } from '~/frontend/views/dashboard/components/SemesterColumn';

interface CurriculumGridProps {
  semesters: Semester[];
  major: string;
  statuses: Record<string, string>;
  selections: Record<string, string>;
  filter: CourseStatusFilter;
  search: string;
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
      <Reveal key={cardKey} className="grid">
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
      </Reveal>
    );
  };

  const renderSemester = (semester: Semester) => {
    const resolvedCourses = resolveSemester(semester, major, selections);
    const semesterCredits = sumCredits(resolvedCourses);
    const visibleCourses = resolvedCourses.filter((course) => {
      const info = getCourseStatus(course, statuses);
      return matchesCourseFilter(course, info.status, filter, search);
    });
    if (visibleCourses.length === 0) return null;
    return (
      <SemesterColumn key={semester.semester} title={semester.semester} credits={semesterCredits}>
        {visibleCourses.map(renderCard)}
      </SemesterColumn>
    );
  };

  const renderedSemesters = semesters.map(renderSemester);
  const hasAnySemester = renderedSemesters.some((item) => item !== null);

  return (
    <section id="curriculumContainer" className="space-y-6">
      {hasAnySemester ? (
        renderedSemesters
      ) : (
        <div className="bg-surface rounded-card border border-border p-12 text-center">
          <p className="text-text-muted font-medium">Không tìm thấy môn học phù hợp với bộ lọc hiện tại.</p>
        </div>
      )}
    </section>
  );
}
