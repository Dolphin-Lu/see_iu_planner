export interface Course {
  code: string;
  name: string;
  credits: number;
  prereq: string[];
  coreq: string[];
  nonCredit?: boolean;
}

export interface Semester {
  semester: string;
  courses: Course[];
}

export interface ResolvedCourse extends Course {
  isSlot?: boolean;
  slotCode?: string;
  slotName?: string;
  semester?: string;
}

export type CourseStatus = 'passed' | 'failed' | 'eligible' | 'locked';

export type CourseStatusFilter = 'all' | CourseStatus;

export type CourseUserStatus = 'none' | 'passed' | 'failed';

export interface CourseStatusInfo {
  status: CourseStatus;
  userStatus: string;
  missing: string[];
  failedPrereqs: string[];
}
