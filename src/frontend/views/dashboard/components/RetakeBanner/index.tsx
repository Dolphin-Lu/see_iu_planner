'use client';

import type { ResolvedCourse } from '~/frontend/types/course';

interface RetakeBannerProps {
  failedCourses: ResolvedCourse[];
  onOpenCourse: (code: string) => void;
}

export function RetakeBanner({ failedCourses, onOpenCourse }: RetakeBannerProps) {
  const hasFailed = failedCourses.length > 0;
  const hiddenClass = hasFailed ? '' : 'hidden ';
  const className = `${hiddenClass}bg-danger-soft border border-danger-border rounded-card p-4 text-sm text-danger`;

  const renderChip = (course: ResolvedCourse, index: number) => {
    return (
      <button
        key={`${course.code}-${index}`}
        data-code={course.code}
        onClick={() => onOpenCourse(course.code)}
        className="retake-chip px-3 py-1.5 rounded-cell bg-surface border border-danger-border text-danger text-xs font-semibold hover:bg-danger-soft transition flex items-center gap-1.5"
      >
        <span>
          {course.code} – {course.name}
        </span>
        <span className="px-1.5 py-0.5 rounded bg-danger-soft text-danger text-micro">{course.credits} TC</span>
      </button>
    );
  };

  return (
    <div id="retakeBanner" className={className}>
      <div className="flex items-start gap-3">
        <svg className="w-5 h-5 text-danger shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="flex-1">
          <h3 className="font-bold text-danger">Danh sách môn cần học lại (Retake)</h3>
          <div id="retakeList" className="mt-2 flex flex-wrap gap-2">
            {failedCourses.map(renderChip)}
          </div>
        </div>
      </div>
    </div>
  );
}
