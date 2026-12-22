export const PASTE_MAX_CHARS = 20000;
export const PASTE_PLACEHOLDER = 'Dán thông tin học phần đã đăng ký vào đây…';
export const PASTE_EXAMPLE_LINES: string[] = [
  'EE090IU  Electronics Devices  01  3  0  EEEE24IU11  40  Hết',
  'Ba / 7 / 3 / A2.509 / 25/01/2027--30/05/2027',
];
export const START_TAB_LABELS = {
  paste: 'Dán thông tin đăng ký',
  file: 'Tải file',
} as const;

export const TIMETABLE_SLOT_BORDER_CLASSES: string[] = [
  'border-tt-cell-1-border border-b-tt-cell-1-edge',
  'border-tt-cell-2-border border-b-tt-cell-2-edge',
  'border-tt-cell-3-border border-b-tt-cell-3-edge',
  'border-tt-cell-4-border border-b-tt-cell-4-edge',
  'border-tt-cell-5-border border-b-tt-cell-5-edge',
  'border-tt-cell-6-border border-b-tt-cell-6-edge',
  'border-tt-cell-7-border border-b-tt-cell-7-edge',
  'border-tt-cell-8-border border-b-tt-cell-8-edge',
  'border-tt-cell-9-border border-b-tt-cell-9-edge',
];

export const TIMETABLE_SLOT_CLASSES: string[] = [
  'bg-tt-cell-1',
  'bg-tt-cell-2',
  'bg-tt-cell-3',
  'bg-tt-cell-4',
  'bg-tt-cell-5',
  'bg-tt-cell-6',
  'bg-tt-cell-7',
  'bg-tt-cell-8',
  'bg-tt-cell-9',
];

export const UPLOAD_HINT = 'PDF, PNG, JPEG, WebP, tối đa 4 MB. Tải thời khóa biểu.';
export const UPLOAD_UNKNOWN_TEXT = 'Không nhận ra loại file. Hãy thử thời khóa biểu rõ nét hơn.';
export const WRONG_KIND_TEXT = 'File này là sơ đồ chương trình đào tạo, không phải thời khóa biểu.';
export const WRONG_KIND_LINK_LABEL = 'Sang trang Vẽ sơ đồ';

export const OUTSIDE_GRID_REASON = 'Tiết nằm ngoài khung 1–12.';
export const TIMETABLE_FULL_NOTE = 'Thời khóa biểu của bạn đã kín từ Thứ Hai đến Chủ nhật, tiết 1–12 nên không thêm được nữa. Hãy xóa bớt môn rồi quay lại.';
export const TIMETABLE_ADD_NOTE_PASTE = 'Dán thêm sẽ được gộp vào lịch hiện tại, không thay thế. Gộp xong bạn bấm Lưu lịch mới ghi vào tài khoản.';
export const TIMETABLE_ADD_NOTE_FILE = 'Tải file thêm sẽ được gộp vào lịch hiện tại, không thay thế. Gộp xong bạn bấm Lưu lịch mới ghi vào tài khoản.';
export const UNSAVED_TEXT = 'Có thay đổi chưa lưu';
export const UNPLACED_SAVE_NOTE = 'Buổi trong khay "Chưa xếp được" sẽ không được lưu cho tới khi bạn đưa vào lưới.';

export const TIMETABLE_CARD_CLASS = 'timetable-card rounded-card border border-b-2 shadow-tt-card text-tt-text';
export const TIMETABLE_BLOCK_CLASS = 'rounded-cell bg-tt-header-bg border border-tt-line-strong border-b-2 border-b-tt-key-edge shadow-tt-block text-tt-text';

// Dán ảnh chụp màn hình đăng ký môn (che thông tin cá nhân trước khi gửi).
export const IMAGE_ALLOWED_TYPES: string[] = ['image/png', 'image/jpeg', 'image/webp'];
export const IMAGE_MAX_SOURCE_BYTES = 20 * 1024 * 1024;
export const IMAGE_MAX_SOURCE_SIDE_PX = 8000;
export const IMAGE_OUTPUT_MAX_SIDE_PX = 2400;
export const IMAGE_JPEG_QUALITIES: number[] = [0.9, 0.8, 0.7, 0.6, 0.5];
export const IMAGE_SHRINK_FACTOR = 0.8;
export const IMAGE_SHRINK_ROUNDS = 6;
export const IMAGE_MIN_RECT_FRACTION = 0.01;
export const IMAGE_OUTPUT_NAME = 'timetable.jpg';
export const IMAGE_OUTPUT_TYPE = 'image/jpeg';
export const IMAGE_BACKGROUND_FILL = '#FFFFFF';
export const IMAGE_REDACT_FILL = '#000000';
export const IMAGE_PASTE_HINT = 'Hoặc dán ảnh chụp màn hình (Ctrl+V) / kéo thả ảnh PNG, JPEG, WebP vào ô này.';
export const IMAGE_PRIVACY_NOTE = 'Ảnh được gửi tới Google (Gemini) để đọc, không lưu lại. Hãy che họ tên và MSSV trước khi gửi.';
export const IMAGE_TYPE_ERROR = 'Chỉ nhận ảnh PNG, JPEG hoặc WebP.';
export const IMAGE_SIZE_ERROR = 'Ảnh quá lớn (tối đa 20 MB, mỗi cạnh tối đa 8000 điểm ảnh).';
export const IMAGE_READ_ERROR = 'Không đọc được ảnh này. Hãy thử ảnh khác.';
export const IMAGE_SHRINK_ERROR = 'Không thu nhỏ được ảnh xuống dưới 4 MB. Hãy cắt bớt ảnh rồi thử lại.';
