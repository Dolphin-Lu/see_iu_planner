import { isBrowser } from './isBrowser';

export function readSession(key: string): string | null {
  if (!isBrowser()) return null;
  return window.sessionStorage.getItem(key);
}
