import { FALLBACK_COURSE_DESCRIPTION } from '~/frontend/constants';
import { COURSE_DESCRIPTIONS } from './data';

export function getCourseDescription(code: string): string {
  const description = COURSE_DESCRIPTIONS[code];
  return description || FALLBACK_COURSE_DESCRIPTION;
}
