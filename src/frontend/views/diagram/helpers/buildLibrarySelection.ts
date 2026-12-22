import type { LibraryFaculty, LibrarySelection } from '~/frontend/types/diagram';

// Lựa chọn hợp lệ gần nhất với ngành/trình độ mong muốn; không khớp thì lấy mục đầu.
export function buildLibrarySelection(faculty: LibraryFaculty, major: string, track: string | null): LibrarySelection {
  const sameMajor = faculty.programs.filter((program) => program.major === major);
  const candidates = sameMajor.length > 0 ? sameMajor : faculty.programs;
  const sameTrack = candidates.find((program) => program.track === track);
  const chosen = sameTrack ?? candidates[0];
  return { facultyId: faculty.id, major: chosen.major, track: chosen.track };
}
