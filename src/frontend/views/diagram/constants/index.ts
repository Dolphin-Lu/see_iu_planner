import type { CourseCategory } from '~/shared/types/extraction';
import type { CellStatus } from '~/frontend/types/diagram';

export const SAME_COLUMN_RATIO = 0.5;
export const LANE_STEP = 8;
export const GUTTER_LANE_STEP = 12;
export const GUTTER_MAX_LANE_STEPS = 4;
// Hai đường song song gần hơn mức này thì coi như dính nhau, bộ tìm đường sẽ né sang làn khác.
export const MIN_LINE_GAP = 7;
// Nhiều đường vào cùng một ô thì mỗi đường vào ở một độ cao, cách nhau chừng này.
export const ENTRY_STEP = 18;
// Chừa mép trên và dưới của ô khi chia điểm vào.
export const ENTRY_EDGE_MARGIN = 10;
// Các mức nhích điểm vào khi đường bị sát đường khác.
export const ENTRY_SHIFTS = [9, -9, 16, -16];
export const MAX_LANE_STEPS = 3;
export const GUTTER_MARGIN = 4;
export const ROW_LANE_MARGIN = 2;
export const DEFAULT_GUTTER_WIDTH = 112;
export const DEFAULT_ROW_GAP = 24;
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

// Vòng tròn biểu tượng: đậm hơn nền ô một bậc.
export const CATEGORY_ICON_CLASS: Record<CourseCategory, string> = {
  general: 'bg-cat-general-border',
  major: 'bg-cat-major-border',
  skill: 'bg-cat-skill-border',
  lab_project: 'bg-cat-lab_project-border',
  language: 'bg-cat-language-border',
  non_accumulated: 'bg-cat-non_accumulated-border',
  elective: 'bg-cat-elective-border',
  other: 'bg-cat-other-border',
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

export const LEGEND_TITLE = 'Cách đọc sơ đồ';
export const ELECTIVE_COLUMN_LABEL = 'Môn tự chọn';
export const ELECTIVE_COLUMN_ORDER = 99;
export const SEARCH_LABEL = 'Tìm môn';
export const SEARCH_PLACEHOLDER = 'Gõ mã hoặc tên môn, vd: EE088, Signals';
export const SEARCH_EMPTY_TEXT = 'Không có môn nào khớp trong sơ đồ này.';
export const SEARCH_CLEAR_LABEL = 'Xem lại cả sơ đồ';
export const SEARCH_MAX_RESULTS = 8;
export const UNLOCK_LABEL = 'Học xong mở được';
export const NONE_TEXT = 'Không có';
export const FOCUS_NEEDS_TITLE = 'Học trước';
export const FOCUS_NO_NEEDS_TEXT = 'Không cần môn nào';
export const FOCUS_NO_UNLOCKS_TEXT = 'Không mở thêm môn nào';
export const FOCUS_TOGETHER_TITLE = 'Học cùng lúc';
export const SHOW_ALL_LINKS_LABEL = 'Hiện tất cả đường nối';
export const PREREQUISITE_PREFIX = 'Cần';
export const PREVIOUS_PREFIX = 'Học trước';
export const COREQUISITE_PREFIX = 'Song hành';
export const PREVIOUS_DASH = '6 4';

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
