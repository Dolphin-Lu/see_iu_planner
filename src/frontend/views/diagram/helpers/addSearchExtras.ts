import type { CurriculumCourse, CurriculumData } from '~/shared/types/extraction';
import { ELECTIVE_COLUMN_LABEL, ELECTIVE_COLUMN_ORDER } from '~/frontend/views/diagram/constants';

// Môn tự chọn chưa đưa lên sơ đồ vẫn tìm được: gom vào một cột riêng, chỉ hiện khi tìm.
export function addSearchExtras(curriculum: CurriculumData, extras: CurriculumCourse[]): CurriculumData {
  if (extras.length === 0) {
    return curriculum;
  }
  const column = { label: ELECTIVE_COLUMN_LABEL, order: ELECTIVE_COLUMN_ORDER, courses: extras };
  return { ...curriculum, semesters: [...curriculum.semesters, column] };
}
