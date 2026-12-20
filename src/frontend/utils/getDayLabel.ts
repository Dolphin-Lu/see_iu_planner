import { DAY_TITLES } from '~/frontend/constants';

export function getDayLabel(dayOfWeek: number): string {
  const title = DAY_TITLES[dayOfWeek];
  if (!title) {
    return `Thứ ${dayOfWeek}`;
  }
  return title.vi;
}
