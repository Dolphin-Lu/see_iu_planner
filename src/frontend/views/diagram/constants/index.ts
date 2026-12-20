import type { CourseCategory } from '~/shared/types/extraction';
import type { CellStatus } from '~/frontend/types/diagram';

export const SAME_COLUMN_RATIO = 0.5;
export const LANE_STEP = 4;
export const MAX_LANE_STEPS = 3;
export const GUTTER_MARGIN = 4;
export const ROW_LANE_MARGIN = 2;
export const DEFAULT_GUTTER_WIDTH = 48;
export const DEFAULT_ROW_GAP = 12;
export const CELL_HIT_PADDING = 1;
export const CORNER_RADIUS = 6;
export const BEND_COST = 24;
export const OVERLAP_PENALTY = 400;
export const FAR_COLUMN_SPAN = 1;

export const CATEGORY_CELL_CLASS: Record<CourseCategory, string> = {
  general: 'bg-cat-general border-cat-general-border',
  major: 'bg-cat-major border-cat-major-border',
  skill: 'bg-cat-skill border-cat-skill-border',
  lab_project: 'bg-cat-lab_project border-cat-lab_project-border',
  language: 'bg-cat-language border-cat-language-border',
  non_accumulated: 'bg-cat-non_accumulated border-cat-non_accumulated-border',
  elective: 'bg-cat-elective border-cat-elective-border',
  other: 'bg-cat-other border-cat-other-border',
};

export const CATEGORY_DOT_CLASS: Record<CourseCategory, string> = {
  general: 'bg-cat-general border-cat-general-border',
  major: 'bg-cat-major border-cat-major-border',
  skill: 'bg-cat-skill border-cat-skill-border',
  lab_project: 'bg-cat-lab_project border-cat-lab_project-border',
  language: 'bg-cat-language border-cat-language-border',
  non_accumulated: 'bg-cat-non_accumulated border-cat-non_accumulated-border',
  elective: 'bg-cat-elective border-cat-elective-border',
  other: 'bg-cat-other border-cat-other-border',
};

// Màu ô theo trạng thái đậu/rớt đồng bộ từ dashboard (thay màu nhóm môn).
export const STATUS_CELL_CLASS: Record<CellStatus, string> = {
  none: '',
  passed: 'bg-success-soft border-success-border',
  failed: 'bg-danger-soft border-danger-border',
};

export const STATUS_MARKS: Record<CellStatus, { symbol: string; label: string; className: string }> = {
  none: { symbol: '', label: '', className: '' },
  passed: { symbol: '✓', label: 'Đã đậu', className: 'text-success' },
  failed: { symbol: '✗', label: 'Đã rớt', className: 'text-danger' },
};

export const UPLOAD_HINT = 'PDF, PNG, JPEG, WebP, tối đa 4 MB. Tải sơ đồ chương trình đào tạo.';
export const UPLOAD_UNKNOWN_TEXT = 'Không nhận ra loại file. Hãy thử sơ đồ chương trình đào tạo rõ nét hơn.';
export const WRONG_KIND_TEXT = 'File này là thời khóa biểu, không phải sơ đồ chương trình đào tạo.';
export const WRONG_KIND_LINK_LABEL = 'Sang trang Vẽ thời khóa biểu';
