import { useCallback, useEffect, useMemo, useState } from 'react';
import type { EligibilityService } from '~/features/curriculum/domain/EligibilityService';
import type { ResolvedCourse } from '~/types/course';
import { PreviewCycle } from '../PreviewCycle';
import type { PreviewStatuses } from '../PreviewCycle';

const STEP_INTERVAL_MS = 2500;
const STATIC_STEP_INDEX = 1;

export interface UsePreviewCycleResult {
  courses: ResolvedCourse[];
  eligibility: EligibilityService;
  setStatus: (code: string, status: string) => void;
}

export function usePreviewCycle(isAnimated: boolean): UsePreviewCycleResult {
  const cycle = useMemo(() => new PreviewCycle(), []);
  const [stepIndex, setStepIndex] = useState(0);
  const [manualStatuses, setManualStatuses] = useState<PreviewStatuses | null>(null);
  const isManual = manualStatuses !== null;
  const visibleStep = isAnimated ? stepIndex : STATIC_STEP_INDEX;
  const autoStatuses = useMemo(() => cycle.statusesAt(visibleStep), [cycle, visibleStep]);
  const statuses = manualStatuses || autoStatuses;
  const courses = useMemo(() => cycle.getCourses(), [cycle]);
  const eligibility = useMemo(() => cycle.createService(statuses), [cycle, statuses]);

  useEffect(() => {
    if (!isAnimated) return;
    if (isManual) return;
    const timerId = window.setInterval(() => {
      setStepIndex((current) => cycle.nextStepIndex(current));
    }, STEP_INTERVAL_MS);
    return () => window.clearInterval(timerId);
  }, [isAnimated, isManual, cycle]);

  const setStatus = useCallback(
    (code: string, status: string) => {
      const next = cycle.withStatus(statuses, code, status);
      setManualStatuses(next);
    },
    [cycle, statuses],
  );

  return { courses, eligibility, setStatus };
}
