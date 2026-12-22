import type { LibraryFaculty, LibraryProgram } from '~/frontend/types/diagram';
import { KNOWN_HANDBOOK_MIN_COVERAGE, LIBRARY_FACULTIES } from '~/frontend/views/diagram/constants';
import { loadFacultyData } from './loadFacultyData';

// Lớp chữ của vài file mất đuôi "IU" nên so phần đầu mã.
function trimCode(code: string): string {
  return code.replace(/IU$/, '');
}

function measureCoverage(program: LibraryProgram, fileCodes: Set<string>): number {
  const courses = program.curriculum.semesters.flatMap((semester) => semester.courses);
  const realCodes = courses.map((course) => course.code).filter((code) => /\d{3}/.test(code));
  const programCodes = [...new Set(realCodes.map(trimCode))];
  const found = programCodes.filter((code) => fileCodes.has(code));
  return found.length / Math.max(programCodes.length, 1);
}

// File vừa thả có phải handbook đã dựng sẵn không: các chương trình của khoa phải trùng gần hết mã môn.
export async function recognizeFaculty(diagramCodes: string[]): Promise<LibraryFaculty | null> {
  const fileCodes = new Set(diagramCodes.map(trimCode));
  for (const faculty of LIBRARY_FACULTIES) {
    const data = await loadFacultyData(faculty.id);
    const coverages = data.programs.map((program) => measureCoverage(program, fileCodes));
    const total = coverages.reduce((sum, coverage) => sum + coverage, 0);
    const average = total / Math.max(coverages.length, 1);
    if (average >= KNOWN_HANDBOOK_MIN_COVERAGE) {
      return faculty;
    }
  }
  return null;
}
