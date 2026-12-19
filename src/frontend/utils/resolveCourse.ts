import type { Course, ResolvedCourse } from '~/frontend/types/course';
import { getSlotPool } from './getSlotPool';
import { getSlotSelection } from './getSlotSelection';
import { isElectiveSlot } from './isElectiveSlot';

export function resolveCourse(course: Course, major: string, selections: Record<string, string>): ResolvedCourse {
  if (!isElectiveSlot(course.code)) return course;
  const slotInfo = { isSlot: true, slotCode: course.code, slotName: course.name };
  const selectedCode = getSlotSelection(selections, course.code);
  if (!selectedCode) return { ...course, ...slotInfo };
  const pool = getSlotPool(major, course.code);
  const found = pool.find((item) => item.code === selectedCode);
  if (!found) return { ...course, ...slotInfo };
  return { ...found, ...slotInfo };
}
