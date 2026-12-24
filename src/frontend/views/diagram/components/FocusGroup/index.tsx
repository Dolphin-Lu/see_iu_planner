import type { FocusCourse } from '~/frontend/views/diagram/helpers';
import { CourseBadge } from '~/frontend/views/diagram/components/CourseBadge';

interface FocusGroupProps {
  title: string;
  courses: FocusCourse[];
  emptyText: string;
  onChoose: (code: string) => void;
}

export function FocusGroup({ title, courses, emptyText, onChoose }: FocusGroupProps) {
  return (
    <div className="flex-1 min-w-0 lg:self-center">
      <p className="mb-1 text-xs font-semibold text-text-muted">{title}</p>
      {courses.length === 0 && <p className="text-sm text-text">{emptyText}</p>}
      <ul className="space-y-1">
        {courses.map((course) => (
          <li key={course.code}>
            <button type="button" disabled={!course.isKnown} onClick={() => onChoose(course.code)} className="w-full flex items-center gap-2 rounded-full p-1 pr-3 text-left text-text transition enabled:hover:bg-surface-muted">
              <CourseBadge code={course.code} name={course.name} category={course.category} />
              <span className="min-w-0">
                <span className="block text-xs font-semibold">{course.name || course.code}</span>
                <span className="block text-micro text-text-muted">
                  {course.isKnown ? course.code : 'Không có trong sơ đồ này'}
                  {course.isPrevious && ' · không cần đậu'}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
