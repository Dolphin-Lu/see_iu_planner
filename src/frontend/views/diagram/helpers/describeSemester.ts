import type { CurriculumSemester } from '~/shared/types/extraction';
import { ELECTIVE_COLUMN_LABEL } from '~/frontend/views/diagram/constants';

export interface SemesterHeading {
  title: string;
  stage: string | null;
}

const YEAR_NUMBERS: Record<string, number> = { freshman: 1, sophomore: 2, junior: 3, senior: 4 };
const SPECIALIZATION_STAGE = 'Chuyên ngành';

function readYear(label: string): number | null {
  const numbered = label.match(/\byear\s*(\d)/i);
  if (numbered) {
    return Number(numbered[1]);
  }
  const named = label.match(/freshman|sophomore|junior|senior/i);
  if (!named) {
    return null;
  }
  const key = named[0].toLowerCase();
  return YEAR_NUMBERS[key];
}

function buildTitle(semester: CurriculumSemester): string {
  const label = semester.label;
  if (label === ELECTIVE_COLUMN_LABEL) {
    return label;
  }
  if (/final year/i.test(label)) {
    return 'Năm cuối';
  }
  const fallback = `Học kỳ ${semester.order}`;
  const year = readYear(label);
  if (year === null) {
    return fallback;
  }
  if (/summer/i.test(label)) {
    return `Năm ${year} – Hè`;
  }
  const term = label.match(/\bsem(?:ester)?\.?\s*(\d)/i);
  if (!term) {
    return fallback;
  }
  return `Năm ${year} – Học kỳ ${term[1]}`;
}

// Tên cột theo nhãn trong handbook (kể cả kỳ hè); nhãn lạ thì dùng số thứ tự như cũ.
export function describeSemester(semester: CurriculumSemester): SemesterHeading {
  const isSpecialization = semester.label.startsWith(SPECIALIZATION_STAGE);
  const stage = isSpecialization ? SPECIALIZATION_STAGE : null;
  const title = buildTitle(semester);
  return { title, stage };
}
