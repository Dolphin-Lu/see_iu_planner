export function isSignedIn(studentId: string, isAuthenticated: boolean): boolean {
  return Boolean(studentId && isAuthenticated);
}
