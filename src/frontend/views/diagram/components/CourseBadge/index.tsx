import type { CourseCategory } from '~/shared/types/extraction';
import type { CellStatus } from '~/frontend/types/diagram';
import { Icon } from '~/frontend/components/Icon';
import { CATEGORY_ICON_CLASS } from '~/frontend/views/diagram/constants';
import { pickCourseIcon } from '~/frontend/utils';

interface CourseBadgeProps {
  code: string;
  name: string;
  category: CourseCategory;
  status?: CellStatus;
}

const CIRCLE_CLASS = 'shrink-0 w-10 h-10 rounded-full flex items-center justify-center';

// Vòng tròn đầu mỗi môn: hình theo mảng môn, màu theo nhóm; đậu/rớt thì đổi thành dấu tích/dấu chéo.
export function CourseBadge({ code, name, category, status = 'none' }: CourseBadgeProps) {
  if (status === 'passed') {
    return (
      <span className={`${CIRCLE_CLASS} bg-success text-on-primary`}>
        <Icon name="check" className="w-5 h-5" />
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className={`${CIRCLE_CLASS} bg-danger text-on-primary`}>
        <Icon name="cross" className="w-5 h-5" />
      </span>
    );
  }
  return (
    <span className={`${CIRCLE_CLASS} ${CATEGORY_ICON_CLASS[category]} text-primary`}>
      <Icon name={pickCourseIcon(code, name)} className="w-5 h-5" />
    </span>
  );
}
