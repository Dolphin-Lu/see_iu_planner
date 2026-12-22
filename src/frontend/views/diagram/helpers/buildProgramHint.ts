import { MAJOR_LABELS } from '~/frontend/constants';

// Câu gợi ý ngành/trình độ gửi kèm chữ handbook để máy chủ chỉ đọc đúng chương trình của người dùng.
export function buildProgramHint(major: string, english: string, cohort: string): string {
  const majorLabel = MAJOR_LABELS[major] ?? major;
  const parts: string[] = [majorLabel];
  if (english) {
    parts.push(`English level ${english}`);
  }
  if (cohort) {
    parts.push(`cohort ${cohort}`);
  }
  return parts.join(', ');
}
