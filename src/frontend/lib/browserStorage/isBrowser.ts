export function isBrowser(): boolean {
  const hasWindow = typeof window !== 'undefined';
  return hasWindow;
}
