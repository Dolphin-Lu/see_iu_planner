import { NO_REFRESH_ACTIONS } from '~/frontend/constants';
import { refreshSession } from './refreshSession';

// Gap 401 thi refresh dung MOT lan roi gui lai; van loi thi tra ket qua 401 dau tien.
export async function retryAfterRefresh<TResult extends { status: number }>(
  action: string,
  firstResult: TResult,
  resend: () => Promise<TResult>,
): Promise<TResult> {
  if (firstResult.status !== 401) {
    return firstResult;
  }
  if (NO_REFRESH_ACTIONS.includes(action)) {
    return firstResult;
  }
  const refreshed = await refreshSession();
  if (!refreshed) {
    return firstResult;
  }
  const secondResult = await resend();
  return secondResult;
}
