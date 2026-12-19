import { useCallback, useState } from 'react';
import { useProgressStore } from '~/frontend/store';
import { describeMajorDetection, detectMajorFromStudentId, normalizeStudentId } from '~/frontend/utils';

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
    const id = normalizeStudentId(rawId);
    if (!id) {
      setBannerText(null);
      return;
    }
    const major = detectMajorFromStudentId(rawId);
    if (!major) {
      setBannerText(null);
      return;
    }
    useProgressStore.getState().setMajor(major);
    const text = describeMajorDetection(major, rawId);
    setBannerText(text);
  }, []);

  const handleInput = useCallback(
    (rawValue: string) => {
      setInputValue(rawValue);
      const normalizedId = normalizeStudentId(rawValue);
      useProgressStore.getState().setStudentId(normalizedId);
      detect(rawValue);
    },
    [detect],
  );

  return { inputValue, bannerText, setInputValue, handleInput, detect };
}
