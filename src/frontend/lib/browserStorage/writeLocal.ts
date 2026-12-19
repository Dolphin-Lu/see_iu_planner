import { isBrowser } from './isBrowser';

export function writeLocal(key: string, value: string): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, value);
}
