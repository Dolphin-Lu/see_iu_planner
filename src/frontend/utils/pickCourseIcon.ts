import type { IconName } from '~/frontend/constants';
import { CODE_PREFIX_ICONS } from '~/frontend/constants';

const PROJECT_WORDS = /project|thesis|capstone|internship|design [12]$/i;
const LAB_WORDS = /\blab(oratory)?\b/i;

// Chọn hình cho môn: đồ án, thí nghiệm nhìn theo tên; còn lại nhìn theo đầu mã.
export function pickCourseIcon(code: string, name: string): IconName {
  if (code === '') {
    return 'plus';
  }
  if (PROJECT_WORDS.test(name)) {
    return 'project';
  }
  if (LAB_WORDS.test(name)) {
    return 'lab';
  }
  const matched = CODE_PREFIX_ICONS.find(([prefix]) => code.startsWith(prefix));
  return matched ? matched[1] : 'book';
}
