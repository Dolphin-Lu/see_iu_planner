import { useCallback, useState } from 'react';
import { progressStore } from '~/features/progress/hooks/useProgress';
import { StudentIdDetector } from '../StudentIdDetector';

const detector = new StudentIdDetector();

export interface StudentIdDetection {
  inputValue: string;
  bannerText: string | null;
  setInputValue: (value: string) => void;
  handleInput: (rawValue: string) => void;
  detect: (rawId: string) => void;
}

export function useStudentIdDetection(): StudentIdDetection {
  const [inputValue, setInputValue] = useState('');
  const [bannerText, setBannerText] = useState<string | null>(null);

  const detect = useCallback((rawId: string) => {
    const id = detector.normalize(rawId);
    if (!id) {
      setBannerText(null);
      return;
    }
    const major = detector.detectMajor(rawId);
    if (!major) {
      setBannerText(null);
      return;
    }
    progressStore.setMajor(major);
    const text = detector.describe(major, rawId);
    setBannerText(text);
  }, []);

  const handleInput = useCallback(
    (rawValue: string) => {
      setInputValue(rawValue);
      const normalizedId = detector.normalize(rawValue);
      progressStore.setStudentId(normalizedId);
      detect(rawValue);
    },
    [detect],
  );

  return { inputValue, bannerText, setInputValue, handleInput, detect };
}
