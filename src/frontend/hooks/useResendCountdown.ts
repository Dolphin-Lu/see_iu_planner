import { useCallback, useEffect, useState } from 'react';

const TICK_MS = 1000;

export interface UseResendCountdownResult {
  secondsLeft: number;
  start: (seconds: number) => void;
  stop: () => void;
}

// Đếm ngược từng giây cho nút "Gửi lại mã".
export function useResendCountdown(): UseResendCountdownResult {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const isRunning = secondsLeft > 0;

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timerId = setTimeout(() => {
      setSecondsLeft((current) => current - 1);
    }, TICK_MS);
    return () => clearTimeout(timerId);
  }, [isRunning, secondsLeft]);

  const start = useCallback((seconds: number) => {
    setSecondsLeft(seconds);
  }, []);

  const stop = useCallback(() => {
    setSecondsLeft(0);
  }, []);

  return { secondsLeft, start, stop };
}
