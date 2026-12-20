import { getApi, postApi } from '~/frontend/lib/apiClient';
import type { ApiCallResult, ProgressData } from '~/shared/types/api';

export function authenticate(mode: string, studentId: string, password: string, data: ProgressData | undefined): Promise<ApiCallResult> {
  return postApi(mode, { action: mode, studentId, password, data });
}

export function fetchSession(): Promise<ApiCallResult> {
  return getApi('me', '');
}

export function logoutRequest(): Promise<ApiCallResult> {
  return postApi('logout', { action: 'logout' });
}

export function requestReset(studentId: string): Promise<ApiCallResult> {
  return postApi('request_reset', { action: 'request_reset', studentId });
}

export function confirmReset(studentId: string, otp: string, newPassword: string): Promise<ApiCallResult> {
  return postApi('confirm_reset', { action: 'confirm_reset', studentId, otp, newPassword });
}
