import { useMemo } from 'react';
import { useProgressStore } from '~/frontend/store';
import type { ResolvedCourse, Semester } from '~/frontend/types/course';
import { flattenSemesters, getCurriculumSemesters } from '~/frontend/utils';

export interface CurriculumData {
  major: string;
  semesters: Semester[];
  statuses: Record<string, string>;
  selections: Record<string, string>;
  allCourses: ResolvedCourse[];
}

export function useCurriculum(): CurriculumData {
  const major = useProgressStore((state) => state.major);
  const statusMap = useProgressStore((state) => state.statusMap);
  const electives = useProgressStore((state) => state.electives);

  const statuses = useMemo(() => statusMap[major] || {}, [statusMap, major]);
  const selections = useMemo(() => electives[major] || {}, [electives, major]);
  const semesters = useMemo(() => getCurriculumSemesters(major), [major]);
  const allCourses = useMemo(() => flattenSemesters(semesters, major, selections), [semesters, major, selections]);

  return { major, semesters, statuses, selections, allCourses };
}
