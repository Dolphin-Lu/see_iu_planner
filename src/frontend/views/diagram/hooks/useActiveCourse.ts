import { useCallback, useState } from 'react';

export interface UseActiveCourseResult {
  activeCode: string | null;
  handleEnter: (code: string, pointerType: string) => void;
  handleLeave: (pointerType: string) => void;
  handlePress: (code: string, pointerType: string) => void;
  handleBackgroundPress: (pointerType: string) => void;
}

// Chuot: re vao la hover. Cam ung/but: cham de chon, cham cho trong de bo chon.
export function useActiveCourse(): UseActiveCourseResult {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  const handleEnter = useCallback((code: string, pointerType: string) => {
    if (pointerType !== 'mouse') return;
    setHoveredCode(code);
  }, []);

  const handleLeave = useCallback((pointerType: string) => {
    if (pointerType !== 'mouse') return;
    setHoveredCode(null);
  }, []);

  const handlePress = useCallback((code: string, pointerType: string) => {
    if (pointerType === 'mouse') return;
    setSelectedCode((current) => (current === code ? null : code));
  }, []);

  const handleBackgroundPress = useCallback((pointerType: string) => {
    if (pointerType === 'mouse') return;
    setSelectedCode(null);
  }, []);

  const activeCode = hoveredCode ?? selectedCode;
  return { activeCode, handleEnter, handleLeave, handlePress, handleBackgroundPress };
}
