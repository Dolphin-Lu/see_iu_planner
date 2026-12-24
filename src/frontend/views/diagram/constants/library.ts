import type { IconName } from '~/frontend/constants';
import type { LibraryFaculty } from '~/frontend/types/diagram';

// Danh mục để hiện trong ô chọn (khớp src/frontend/views/diagram/data/*.json, sửa JSON thì sửa cả đây).
export const LIBRARY_FACULTIES: LibraryFaculty[] = [
  {
    id: 'ee',
    name: 'Khoa Điện (School of Electrical Engineering)',
    source: 'School of EE Handbook 2024',
    trackLabel: 'Trình độ tiếng Anh',
    programs: [
      { id: 'et-ae1', major: 'ET', name: 'Electronics & Telecommunications Engineering', track: 'AE1' },
      { id: 'et-ie2', major: 'ET', name: 'Electronics & Telecommunications Engineering', track: 'IE2' },
      { id: 'et-ie1', major: 'ET', name: 'Electronics & Telecommunications Engineering', track: 'IE1' },
      { id: 'et-ie0', major: 'ET', name: 'Electronics & Telecommunications Engineering', track: 'IE0' },
      { id: 'cea-ae1', major: 'CEA', name: 'Control Engineering & Automation', track: 'AE1' },
      { id: 'cea-ie2', major: 'CEA', name: 'Control Engineering & Automation', track: 'IE2' },
      { id: 'cea-ie1', major: 'CEA', name: 'Control Engineering & Automation', track: 'IE1' },
      { id: 'cea-ie0', major: 'CEA', name: 'Control Engineering & Automation', track: 'IE0' },
    ],
  },
  {
    id: 'scse',
    name: 'Khoa CNTT (School of Computer Science & Engineering)',
    source: 'HCMIU SCSE Handbook 2024-2025',
    trackLabel: 'Chuyên ngành',
    programs: [
      { id: 'cs', major: 'CS', name: 'Computer Science', track: null },
      { id: 'ce', major: 'CE', name: 'Computer Engineering', track: null },
      { id: 'ne', major: 'NE', name: 'Network Engineering', track: null },
      { id: 'ds', major: 'DS', name: 'Data Science', track: null },
    ],
  },
  {
    id: 'business',
    name: 'Khoa Kinh doanh (School of Business)',
    source: 'School of Business Handbook 2024-2025',
    trackLabel: 'Chuyên ngành',
    programs: [
      { id: 'ba-bm', major: 'BA', name: 'Business Administration', track: 'Business Management' },
      { id: 'ba-hm', major: 'BA', name: 'Business Administration', track: 'Hospitality Management' },
      { id: 'ba-ib', major: 'BA', name: 'Business Administration', track: 'International Business' },
      { id: 'ba-mk', major: 'BA', name: 'Business Administration', track: 'Marketing' },
      { id: 'mkt-dm', major: 'MKT', name: 'Marketing', track: 'Digital Marketing' },
      { id: 'mkt-mom', major: 'MKT', name: 'Marketing', track: 'Marketing Operational Management' },
    ],
  },
];

// Đúng khoa trùng trung bình trên 90% mã môn, khác khoa dưới 50%.
export const KNOWN_HANDBOOK_MIN_COVERAGE = 0.85;
export const LIBRARY_PROGRESS_FACULTY = 'ee';
export const LIBRARY_DISCLAIMER = 'Dữ liệu dựng từ handbook, hãy đối chiếu với phòng đào tạo khi đăng ký.';
export const LIBRARY_CONDITIONS_TITLE = 'Điều kiện cần biết';
// Mã ô tự chọn dùng chung với dashboard (src/frontend/utils/data): EEAC-E1, EE-E1, XX---IU.
export const MAJOR_SLOT_PREFIX: Record<string, string> = { ET: 'EE-E', CEA: 'EEAC-E' };
export const ELECTIVE_PICK_HINT = 'Bấm để đưa lên sơ đồ, bấm lại để gỡ.';
export const ELECTIVE_IN_ROUTE_LABEL = 'Đã có trong sơ đồ';
export const ELECTIVE_FULL_TEXT = 'Đã đủ số ô. Bấm vào một môn đã chọn để gỡ rồi chọn môn khác.';
export const GENERAL_ELECTIVES_TITLE = 'Môn tự chọn chung (General Elective)';
export const GENERAL_ELECTIVES_RULE = 'Chọn 1 môn. Bấm môn khác để đổi.';
export const LIBRARY_ELECTIVES_TITLE = 'Môn tự chọn của ngành';
export const LIBRARY_NOTES_TITLE = 'Ghi chú';
export const LIBRARY_LOAD_ERROR = 'Không tải được sơ đồ. Vui lòng thử lại.';
export const NO_RELATION_TEXT = 'Tài liệu này không ghi tiên quyết/song hành nên sơ đồ không có đường nối.';
export const CUSTOM_UPLOAD_TITLE = 'Khoa hoặc trường khác? Tải sơ đồ của bạn lên';

export const FACULTY_ICONS: Record<string, IconName> = { ee: 'circuit', scse: 'code', business: 'chart' };
