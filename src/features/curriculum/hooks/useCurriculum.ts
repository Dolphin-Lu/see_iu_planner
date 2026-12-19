import { useMemo } from 'react';
import type { ResolvedCourse, Semester } from '~/types/course';
import { useProgress } from '~/features/progress/hooks/useProgress';
import { CourseResolver } from '../domain/CourseResolver';
import { CurriculumCatalog } from '../domain/CurriculumCatalog';
import { EligibilityService } from '../domain/EligibilityService';

export interface CurriculumView {
  major: string;
  semesters: Semester[];
  resolver: CourseResolver;
  eligibility: EligibilityService;
  allCourses: ResolvedCourse[];
}

export function useCurriculum(): CurriculumView {
  const progress = useProgress();
  const major = progress.major;
  const userStatuses = progress.statusMap[major] || {};
  const selections = progress.electives[major] || {};

  const semesters = useMemo(() => CurriculumCatalog.getSemesters(major), [major]);
  const resolver = useMemo(() => new CourseResolver(major, selections), [major, selections]);
  const eligibility = useMemo(() => new EligibilityService(userStatuses), [userStatuses]);
  const allCourses = useMemo(() => resolver.flatten(semesters), [resolver, semesters]);

  return { major, semesters, resolver, eligibility, allCourses };
}
