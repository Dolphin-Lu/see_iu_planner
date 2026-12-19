export type MessageTone = 'error' | 'success';

export interface FormMessage {
  text: string;
  tone: MessageTone;
}

export type AuthMode = 'login' | 'register';

export interface ToastState {
  message: string;
  isVisible: boolean;
}
