export function isSignedIn(studentId: string, password: string): boolean {
  return Boolean(studentId && password);
}
