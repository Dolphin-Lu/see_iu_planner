import type { LibraryFaculty, SelectOption } from '~/frontend/types/diagram';

// Ngành không chia trình độ/chuyên ngành thì trả danh sách rỗng.
export function listTrackOptions(faculty: LibraryFaculty, major: string): SelectOption[] {
  const options: SelectOption[] = [];
  faculty.programs.forEach((program) => {
    if (program.major !== major || !program.track) {
      return;
    }
    options.push({ value: program.track, label: program.track });
  });
  return options;
}
