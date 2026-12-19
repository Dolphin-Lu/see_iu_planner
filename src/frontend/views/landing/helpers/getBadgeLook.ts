import { BADGE_LOOKS, type BadgeLook } from '../constants';

export function getBadgeLook(index: number): BadgeLook {
  const safeIndex = index % BADGE_LOOKS.length;
  return BADGE_LOOKS[safeIndex];
}
