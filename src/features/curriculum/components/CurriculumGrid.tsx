'use client';

import type { CourseStatusFilter, ResolvedCourse, Semester } from '~/types/course';
import { CourseFilter } from '../domain/CourseFilter';
import { CourseResolver } from '../domain/CourseResolver';
import type { EligibilityService } from '../domain/EligibilityService';
import { CourseCard } from './CourseCard';
import { SemesterColumn } from './SemesterColumn';

interface CurriculumGridProps {
  semesters: Semester[];
  resolver: CourseResolver;
  eligibility: EligibilityService;
  filter: CourseStatusFilter;
  search: string;
  onSetStatus: (code: string, status: string) => void;
  onElectiveChange: (slotCode: string, selectedCode: string) => void;
  onOpenDetail: (code: string) => void;
}

function sumCredits(courses: ResolvedCourse[]): number {
  let total = 0;
  courses.forEach((course) => {
    if (!course.nonCredit) total += course.credits;
  });
  return total;
}

export function CurriculumGrid({
  semesters,
  resolver,
  eligibility,
  filter,
  search,
  onSetStatus,
  onElectiveChange,
  onOpenDetail,
}: CurriculumGridProps) {
  const courseFilter = new CourseFilter(filter, search);

  const renderCard = (course: ResolvedCourse) => {
    const info = eligibility.getCourseStatus(course);
    const slotCode = course.slotCode || '';
    const cardKey = course.isSlot ? slotCode : course.code;
    return (
      <CourseCard
        key={cardKey}
        course={course}
        info={info}
        getUserStatus={(code) => eligibility.getUserStatus(code)}
        electivePool={course.isSlot ? resolver.getPool(slotCode) : []}
        selectedElective={resolver.getSelection(slotCode)}
        isGeneralSlot={CourseResolver.isGeneralSlot(slotCode)}
        onSetStatus={onSetStatus}
        onElectiveChange={onElectiveChange}
        onOpenDetail={onOpenDetail}
      />
    );
  };

  const renderSemester = (semester: Semester) => {
    const resolvedCourses = resolver.resolveSemester(semester);
    const semesterCredits = sumCredits(resolvedCourses);
    const visibleCourses = resolvedCourses.filter((course) => {
      const info = eligibility.getCourseStatus(course);
      return courseFilter.matches(course, info.status);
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
        <div className="bg-surface rounded-2xl border border-border p-12 text-center">
          <p className="text-text-muted font-medium">Không tìm thấy môn học phù hợp với bộ lọc hiện tại.</p>
        </div>
      )}
    </section>
  );
}
