'use client';

import type { ResolvedCourse } from '~/frontend/types/course';

interface RetakeBannerProps {
  failedCourses: ResolvedCourse[];
  onOpenCourse: (code: string) => void;
}

export function RetakeBanner({ failedCourses, onOpenCourse }: RetakeBannerProps) {
  const hasFailed = failedCourses.length > 0;
  const hiddenClass = hasFailed ? '' : 'hidden ';
  const className = `${hiddenClass}flex flex-wrap items-start gap-x-4 gap-y-1`;

  const renderChip = (course: ResolvedCourse, index: number) => {
    return (
      <button
        key={`${course.code}-${index}`}
        data-code={course.code}
        onClick={() => onOpenCourse(course.code)}
        className="retake-chip px-3 py-1.5 rounded-full bg-danger-soft text-danger text-xs font-semibold hover:bg-danger-border transition flex items-center gap-1.5"
      >
        {course.name}
        <span className="font-normal">
          {course.code}, {course.credits} TC
        </span>
      </button>
    );
  };

  return (
    <div id="retakeBanner" className={className}>
      <h3 className="py-1.5 text-sm font-bold text-danger">Cần học lại</h3>
      <div id="retakeList" className="flex flex-wrap gap-2">
        {failedCourses.map(renderChip)}
      </div>
    </div>
  );
}
