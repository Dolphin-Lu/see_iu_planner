export interface ToastState {
  message: string;
  isVisible: boolean;
}

type Listener = () => void;

const TOAST_DURATION_MS = 2800;

export class ToastStore {
  private state: ToastState = { message: '', isVisible: false };
  private readonly serverState: ToastState = { message: '', isVisible: false };
  private readonly listeners = new Set<Listener>();
  private timer: ReturnType<typeof setTimeout> | null = null;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): ToastState => {
    return this.state;
  };

  getServerSnapshot = (): ToastState => {
    return this.serverState;
  };

  show = (message: string): void => {
    this.replaceState({ message, isVisible: true });
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(this.hide, TOAST_DURATION_MS);
  };

  private hide = (): void => {
    this.replaceState({ message: this.state.message, isVisible: false });
  };

  private replaceState(next: ToastState): void {
    this.state = next;
    this.listeners.forEach((listener) => listener());
  }
}
