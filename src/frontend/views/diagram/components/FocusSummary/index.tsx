import type { CurriculumData } from '~/shared/types/extraction';
import type { CourseRelations } from '~/frontend/types/diagram';
import { CourseBadge } from '~/frontend/views/diagram/components/CourseBadge';
import { FocusGroup } from '~/frontend/views/diagram/components/FocusGroup';
import { Icon } from '~/frontend/components/Icon';
import { FOCUS_NEEDS_TITLE, FOCUS_NO_NEEDS_TEXT, FOCUS_NO_UNLOCKS_TEXT, FOCUS_TOGETHER_TITLE, UNLOCK_LABEL } from '~/frontend/views/diagram/constants';
import { describeFocus } from '~/frontend/views/diagram/helpers';

interface FocusSummaryProps {
  curriculum: CurriculumData;
  relations: CourseRelations;
  code: string;
  onChoose: (code: string) => void;
}

const ARROW_CLASS = 'self-center w-6 h-6 text-border-strong rotate-90 lg:rotate-0';

// Đọc từ trái sang phải: học trước → môn đang tìm (kèm môn học cùng lúc) → học xong mở được.
export function FocusSummary({ curriculum, relations, code, onChoose }: FocusSummaryProps) {
  const courses = curriculum.semesters.flatMap((semester) => semester.courses);
  const course = courses.find((item) => item.code === code);
  if (!course) return null;
  const groups = describeFocus(curriculum, course, relations[code]);

  return (
    <section aria-live="polite" className="rounded-card border border-border bg-surface p-4 shadow-card">
      <div className="flex flex-col lg:flex-row gap-4">
        <FocusGroup title={FOCUS_NEEDS_TITLE} courses={groups.needs} emptyText={FOCUS_NO_NEEDS_TEXT} onChoose={onChoose} />
        <Icon name="arrowRight" className={ARROW_CLASS} />
        <div className="flex-1 min-w-0 lg:self-center space-y-3">
          <div className="flex items-center gap-3 rounded-full bg-primary p-2 pr-5 text-on-primary">
            <CourseBadge code={course.code} name={course.name} category={course.category} />
            <div className="min-w-0">
              <h2 className="text-sm font-bold">{course.name}</h2>
              <p className="text-xs text-on-primary-muted">
                {course.code} · {course.credits} tín chỉ
              </p>
            </div>
          </div>
          {groups.together.length > 0 && <FocusGroup title={FOCUS_TOGETHER_TITLE} courses={groups.together} emptyText="" onChoose={onChoose} />}
        </div>
        <Icon name="arrowRight" className={ARROW_CLASS} />
        <FocusGroup title={UNLOCK_LABEL} courses={groups.unlocks} emptyText={FOCUS_NO_UNLOCKS_TEXT} onChoose={onChoose} />
      </div>
      {course.note && <p className="mt-3 text-xs text-text-muted">{course.note}</p>}
    </section>
  );
}
