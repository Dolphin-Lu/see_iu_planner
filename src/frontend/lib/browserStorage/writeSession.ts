import { isBrowser } from './isBrowser';

export function writeSession(key: string, value: string): void {
  if (!isBrowser()) return;
  window.sessionStorage.setItem(key, value);
}
