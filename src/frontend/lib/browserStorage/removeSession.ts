import { isBrowser } from './isBrowser';

export function removeSession(key: string): void {
  if (!isBrowser()) return;
  window.sessionStorage.removeItem(key);
}
