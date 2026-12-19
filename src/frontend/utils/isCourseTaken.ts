import { getUserStatus } from './getUserStatus';

export function isCourseTaken(statuses: Record<string, string>, code: string): boolean {
  const userStatus = getUserStatus(statuses, code);
  if (userStatus === 'passed') return true;
  return userStatus === 'failed';
}
