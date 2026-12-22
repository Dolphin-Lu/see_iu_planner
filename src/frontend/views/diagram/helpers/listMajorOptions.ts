import type { LibraryFaculty, SelectOption } from '~/frontend/types/diagram';

export function listMajorOptions(faculty: LibraryFaculty): SelectOption[] {
  const options: SelectOption[] = [];
  faculty.programs.forEach((program) => {
    const isListed = options.some((option) => option.value === program.major);
    if (isListed) {
      return;
    }
    const label = `${program.name} (${program.major})`;
    options.push({ value: program.major, label });
  });
  return options;
}
