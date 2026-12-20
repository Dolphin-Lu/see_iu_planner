import { API_ENDPOINT } from '~/frontend/constants';

let inFlightRefresh: Promise<boolean> | null = null;

async function requestRefresh(): Promise<boolean> {
  const url = `${API_ENDPOINT}?action=refresh`;
  const headers = { 'Content-Type': 'application/json' };
  try {
    const response = await fetch(url, { method: 'POST', headers, body: '{}', credentials: 'same-origin' });
    return response.ok;
  } catch {
    return false;
  }
}

// Nhieu request cung gap 401 thi chi gui MOT refresh (refresh token xoay vong, gui 2 lan se bi coi la danh cap).
export function refreshSession(): Promise<boolean> {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }
  const started = requestRefresh();
  inFlightRefresh = started;
  started.finally(() => {
    inFlightRefresh = null;
  });
  return started;
}
