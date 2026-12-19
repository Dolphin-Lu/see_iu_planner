import { isBrowser } from './isBrowser';

export function removeLocal(key: string): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(key);
}
