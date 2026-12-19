import { isBrowser } from './isBrowser';

export function readLocal(key: string): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(key);
}
