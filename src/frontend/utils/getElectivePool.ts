import type { Course } from '~/frontend/types/course';
import { ELECTIVE_POOLS } from './data';

export function getElectivePool(poolKey: string): Course[] {
  const pool = ELECTIVE_POOLS[poolKey];
  return pool || [];
}
