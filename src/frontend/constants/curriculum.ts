export const GENERAL_SLOT_CODE = 'XX---IU';
export const REQUIRED_CREDITS = 152;
export const YEAR_ONE_SEMESTER_COUNT = 2;
export const DEFAULT_MAJOR = 'CEA';
export const DEFAULT_COHORT = 'K24';
export const DEFAULT_ENGLISH = 'AE1';

export const FALLBACK_COURSE_DESCRIPTION =
  'Môn học thuộc chương trình đào tạo chính khóa/tự chọn theo School of Electrical Engineering Student Handbook 2024.';

export const MAJOR_LABELS: Record<string, string> = {
  CEA: 'Control Engineering & Automation (CEA)',
  ET: 'Electronics & Telecommunications (ET)',
};

export const STATUS_BUTTONS: { target: string; label: string }[] = [
  { target: 'none', label: 'Chưa' },
  { target: 'passed', label: 'Đậu' },
  { target: 'failed', label: 'Rớt' },
];
