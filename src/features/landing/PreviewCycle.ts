import { CurriculumCatalog } from '~/features/curriculum/domain/CurriculumCatalog';
import { EligibilityService } from '~/features/curriculum/domain/EligibilityService';
import type { Course, ResolvedCourse } from '~/types/course';

export type PreviewStatuses = Record<string, string>;

interface PreviewStep {
  code: string;
  status: string;
}

export class PreviewCycle {
  private static readonly COURSE_CODES = ['MA001IU', 'PH013IU', 'MA003IU', 'EE051IU'];

  private static readonly STEPS: PreviewStep[] = [
    { code: 'MA001IU', status: 'passed' },
    { code: 'PH013IU', status: 'passed' },
    { code: 'MA003IU', status: 'failed' },
    { code: 'EE051IU', status: 'passed' },
  ];

  getCourses(): ResolvedCourse[] {
    const semesters = CurriculumCatalog.getSemesters('CEA');
    const allCourses: Course[] = semesters.flatMap((semester) => semester.courses);
    const result: ResolvedCourse[] = [];
    for (const code of PreviewCycle.COURSE_CODES) {
      const found = allCourses.find((course) => course.code === code);
      if (found) result.push(found);
    }
    return result;
  }

  getStateCount(): number {
    return PreviewCycle.STEPS.length + 1;
  }

  nextStepIndex(current: number): number {
    return (current + 1) % this.getStateCount();
  }

  statusesAt(stepIndex: number): PreviewStatuses {
    const statuses: PreviewStatuses = {};
    const appliedSteps = PreviewCycle.STEPS.slice(0, stepIndex);
    for (const step of appliedSteps) {
      statuses[step.code] = step.status;
    }
    return statuses;
  }

  withStatus(statuses: PreviewStatuses, code: string, status: string): PreviewStatuses {
    return { ...statuses, [code]: status };
  }

  createService(statuses: PreviewStatuses): EligibilityService {
    return new EligibilityService(statuses);
  }
}
