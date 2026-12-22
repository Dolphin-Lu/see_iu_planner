import type { CurriculumCourse } from '~/shared/types/extraction';

// Bỏ dấu câu, khoảng trắng, "s" số nhiều; "Laboratory" và "Lab" coi như một.
function normalizeName(name: string): string {
  const words = name.normalize('NFC').toLowerCase().replace(/laborator(?:y|ies)/g, 'lab');
  const tokens = words.split(/[^\p{L}\p{N}]+/u).filter((token) => token !== '');
  const singulars = tokens.map((token) => token.replace(/([^s])s$/, '$1'));
  return singulars.join('');
}

function findCode(name: string, courses: CurriculumCourse[]): string | null {
  const target = normalizeName(name);
  const matches = courses.filter((course) => course.code !== '' && normalizeName(course.name) === target);
  const codes = new Set(matches.map((course) => course.code));
  if (target === '' || codes.size !== 1) {
    return null;
  }
  return [...codes][0];
}

function findAllCodes(names: string[], courses: CurriculumCourse[]): string[] | null {
  const codes: string[] = [];
  for (const name of names) {
    const code = findCode(name, courses);
    if (!code) {
      return null;
    }
    codes.push(code);
  }
  return codes;
}

// Tìm mã theo tên môn, phải khớp đúng một môn trong sơ đồ; không chắc thì trả null chứ không đoán.
// Thử nguyên câu trước vì tên môn có thể chứa "and" hoặc dấu phẩy.
export function findCodesByName(text: string, courses: CurriculumCourse[]): string[] | null {
  const splitters = [/$^/, /[,;]/, /[,;&+]|\band\b|\bvà\b/i];
  for (const splitter of splitters) {
    const names = text.split(splitter).filter((name) => name.trim() !== '');
    const codes = findAllCodes(names, courses);
    if (codes && codes.length > 0) {
      return codes;
    }
  }
  return null;
}
