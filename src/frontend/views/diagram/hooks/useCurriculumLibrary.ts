import { useCallback, useRef, useState } from 'react';
import { useProgressStore } from '~/frontend/store';
import type { LibraryProgram, LibrarySelection } from '~/frontend/types/diagram';
import { LIBRARY_FACULTIES, LIBRARY_LOAD_ERROR, LIBRARY_PROGRESS_FACULTY } from '~/frontend/views/diagram/constants';
import { buildLibrarySelection, findFaculty, listMajorOptions, listTrackOptions, loadFacultyData } from '~/frontend/views/diagram/helpers';

// Sơ đồ dựng sẵn: chọn khoa/ngành rồi nạp JSON. Không gọi API, không ghi vào store.
export function useCurriculumLibrary() {
  const major = useProgressStore((state) => state.major);
  const english = useProgressStore((state) => state.english);
  const [picked, setPicked] = useState<LibrarySelection | null>(null);
  const [program, setProgram] = useState<LibraryProgram | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const requestRef = useRef(0);

  // Chưa tự chọn thì điền theo ngành/trình độ đang đặt ở dashboard.
  const progressFaculty = findFaculty(LIBRARY_PROGRESS_FACULTY);
  const selection = picked ?? buildLibrarySelection(progressFaculty, major, english);
  const faculty = findFaculty(selection.facultyId);
  const facultyOptions = LIBRARY_FACULTIES.map((item) => ({ value: item.id, label: item.name }));
  const majorOptions = listMajorOptions(faculty);
  const trackOptions = listTrackOptions(faculty, selection.major);

  const selectFaculty = (facultyId: string) => {
    const nextFaculty = findFaculty(facultyId);
    setPicked(buildLibrarySelection(nextFaculty, major, english));
    setErrorText(null);
  };

  const selectMajor = (nextMajor: string) => {
    setPicked(buildLibrarySelection(faculty, nextMajor, selection.track));
    setErrorText(null);
  };

  const selectTrack = (track: string) => {
    setPicked(buildLibrarySelection(faculty, selection.major, track));
    setErrorText(null);
  };

  const openSelection = async (target: LibrarySelection) => {
    requestRef.current += 1;
    const requestId = requestRef.current;
    setPicked(target);
    setErrorText(null);
    setLoading(true);
    try {
      const data = await loadFacultyData(target.facultyId);
      if (requestId !== requestRef.current) return;
      const found = data.programs.find((item) => item.major === target.major && item.track === target.track);
      if (!found) {
        setErrorText(LIBRARY_LOAD_ERROR);
        return;
      }
      setProgram(found);
    } catch {
      if (requestId !== requestRef.current) return;
      setErrorText(LIBRARY_LOAD_ERROR);
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  };

  const open = () => openSelection(selection);

  const close = useCallback(() => {
    requestRef.current += 1;
    setProgram(null);
    setLoading(false);
    setErrorText(null);
  }, []);

  return { selection, faculty, facultyOptions, majorOptions, trackOptions, program, isLoading, errorText, selectFaculty, selectMajor, selectTrack, open, openSelection, close };
}

export type UseCurriculumLibraryResult = ReturnType<typeof useCurriculumLibrary>;
