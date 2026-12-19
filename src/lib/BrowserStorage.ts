export class BrowserStorage {
  private isBrowser(): boolean {
    const hasWindow = typeof window !== 'undefined';
    return hasWindow;
  }

  getLocal(key: string): string | null {
    if (!this.isBrowser()) return null;
    return window.localStorage.getItem(key);
  }

  setLocal(key: string, value: string): void {
    if (!this.isBrowser()) return;
    window.localStorage.setItem(key, value);
  }

  removeLocal(key: string): void {
    if (!this.isBrowser()) return;
    window.localStorage.removeItem(key);
  }

  getSession(key: string): string | null {
    if (!this.isBrowser()) return null;
    return window.sessionStorage.getItem(key);
  }

  setSession(key: string, value: string): void {
    if (!this.isBrowser()) return;
    window.sessionStorage.setItem(key, value);
  }

  removeSession(key: string): void {
    if (!this.isBrowser()) return;
    window.sessionStorage.removeItem(key);
  }
}
