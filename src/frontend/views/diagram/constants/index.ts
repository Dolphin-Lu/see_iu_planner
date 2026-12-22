import type { CourseCategory } from '~/shared/types/extraction';
import type { CellStatus } from '~/frontend/types/diagram';

export const SAME_COLUMN_RATIO = 0.5;
export const LANE_STEP = 4;
export const GUTTER_LANE_STEP = 8;
// Nhiều đường vào cùng một ô thì mỗi đường vào ở một độ cao, cách nhau chừng này.
export const ENTRY_STEP = 10;
export const MAX_LANE_STEPS = 3;
export const GUTTER_MARGIN = 4;
export const ROW_LANE_MARGIN = 2;
export const DEFAULT_GUTTER_WIDTH = 64;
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

export const SHOW_ALL_LINKS_LABEL = 'Hiện tất cả đường nối';
export const PREREQUISITE_PREFIX = 'Cần';
export const COREQUISITE_PREFIX = 'Song hành';

export const UPLOAD_HINT = 'PDF, PNG, JPEG, WebP, tối đa 4 MB. Tải sơ đồ chương trình đào tạo.';
export const UPLOAD_UNKNOWN_TEXT = 'Không nhận ra loại file. Hãy thử sơ đồ chương trình đào tạo rõ nét hơn.';
export const WRONG_KIND_TEXT = 'File này là thời khóa biểu, không phải sơ đồ chương trình đào tạo.';
export const WRONG_KIND_LINK_LABEL = 'Sang trang Vẽ thời khóa biểu';

// Chọn trang PDF ngay trên máy (handbook rất nặng, không gửi cả file).
export const PICK_MAX_PAGES = 10;
export const PICK_WINDOW_SIZE = 24;
export const PICK_THUMB_WIDTH = 240;
export const PICK_DIRECT_MAX_PAGES = 3;
export const PDF_INITIAL_BYTES = 65536;
export const PDF_RANGE_CHUNK_BYTES = 1048576;
export const SELECTION_FILE_NAME = 'trang-da-chon.pdf';
export const SELECTION_SIZE_MARGIN = 0.95;
export const SELECTION_TOO_LARGE_CODE = 'SELECTION_TOO_LARGE';
export const PDF_POINTS_PER_INCH = 72;
export const JPEG_MIME = 'image/jpeg';

// Từng mức thử: độ phân giải (dpi) và chất lượng JPEG; hạ dần cho tới khi file nhỏ hơn giới hạn gửi.
// Không hạ dưới 150 dpi: thấp hơn thì chữ nhỏ trong bảng bị mờ, đọc sai.
export const RENDER_LEVELS: { dpi: number; quality: number }[] = [
  { dpi: 200, quality: 0.75 },
  { dpi: 170, quality: 0.65 },
  { dpi: 150, quality: 0.6 },
];

// Lấy chữ thật từ PDF (không cần ảnh): chỉ dùng khi trang có đủ chữ; ít hơn thì coi là PDF quét và dùng ảnh.
export const MIN_TEXT_CHARS_PER_PAGE = 200;
export const MAX_TEXT_CHARS = 60000;
export const TEXT_LINE_TOLERANCE = 3;
export const TEXT_COLUMN_GAP = 8;
export const TEXT_SELECTION_TOO_LONG_CODE = 'TEXT_SELECTION_TOO_LONG';

// Quét trang PDF ngay trên máy: tự tích trang sơ đồ, nhận bố cục hộp, nhặt tiên quyết/song hành.
export const DIAGRAM_PAGE_MIN_CODES = 8;
export const BOX_MIN_CODE_LINES = 4;
export const BOX_MAX_ROW_RATIO = 0.3;

export * from './library';
