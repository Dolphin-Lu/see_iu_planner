import { LIBRARY_FACULTIES } from '~/frontend/views/diagram/constants';
import type { LibraryFaculty } from '~/frontend/types/diagram';

export function findFaculty(facultyId: string): LibraryFaculty {
  const faculty = LIBRARY_FACULTIES.find((item) => item.id === facultyId);
  return faculty ?? LIBRARY_FACULTIES[0];
}
