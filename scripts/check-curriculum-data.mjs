// So dữ liệu sơ đồ dựng sẵn với handbook. Cách dùng:
//   node scripts/check-curriculum-data.mjs                     chỉ kiểm cấu trúc 3 file JSON
//   node scripts/check-curriculum-data.mjs ee "<handbook.pdf>" so thêm tiên quyết với phần chữ
// Chỉ so được quan hệ ghi bằng CHỮ. Mũi tên trong hình phải có người đối chiếu.
import fs from 'node:fs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const DATA_DIR = new URL('../src/frontend/views/diagram/data/', import.meta.url);
const FACULTIES = ['ee', 'scse', 'business'];
const CODE_PATTERN = /[A-Z]{2,5}\d{3}(?:IU)?/g;
const TITLE_PATTERN = /^[A-Z]{2,5}\d{3}(?:IU)?.*\dcredit/i;

const [, , facultyId, pdfPath] = process.argv;
const problems = [];
const notices = new Set();

function loadFaculty(id) {
  const text = fs.readFileSync(new URL(`${id}.json`, DATA_DIR), 'utf8');
  return JSON.parse(text);
}

function normalizeCode(code) {
  return code.endsWith('IU') ? code : `${code}IU`;
}

function checkRelation(label, course, otherCode, positions, isPrerequisite) {
  if (!positions.has(otherCode)) {
    problems.push(`${label}: ${course.code} trỏ tới ${otherCode} không có trong lộ trình`);
    return;
  }
  const isLate = positions.get(otherCode) >= positions.get(course.code);
  if (isPrerequisite && isLate && !course.note) {
    problems.push(`${label}: ${course.code} cần ${otherCode} nhưng môn đó xếp cùng hoặc sau học kỳ, chưa có ghi chú`);
  }
}

function checkStructure(faculty) {
  faculty.programs.forEach((program) => {
    const label = program.id;
    const positions = new Map();
    const courses = [];
    program.curriculum.semesters.forEach((semester, index) => {
      semester.courses.forEach((course) => {
        courses.push(course);
        positions.set(course.code, index);
      });
    });
    courses.forEach((course) => {
      course.prerequisites.forEach((code) => checkRelation(label, course, code, positions, true));
      course.corequisites.forEach((code) => checkRelation(label, course, code, positions, false));
      const previousCourses = course.previousCourses ?? [];
      previousCourses.forEach((code) => checkRelation(label, course, code, positions, true));
    });
    if (!program.conditions || program.conditions.length === 0) {
      problems.push(`${label}: chưa có mục điều kiện`);
    }
  });
}

async function readLines(path) {
  const data = new Uint8Array(fs.readFileSync(path));
  const doc = await getDocument({ data, verbosity: 0 }).promise;
  const lines = [];
  for (let number = 1; number <= doc.numPages; number += 1) {
    const page = await doc.getPage(number);
    const content = await page.getTextContent();
    let current = '';
    content.items.forEach((item) => {
      current += item.str;
      if (item.hasEOL) {
        lines.push(current);
        current = '';
      }
    });
    lines.push(current);
  }
  return lines;
}

// Lấy MỌI mã môn đứng sau chữ "requisite" cho tới tiêu đề môn kế tiếp, không phụ thuộc cách xuống dòng.
function readHandbookRelations(lines) {
  const relations = new Map();
  let titles = [];
  let isInside = false;
  lines.forEach((line) => {
    const compact = line.replace(/\s/g, '');
    if (TITLE_PATTERN.test(compact)) {
      titles = (compact.match(CODE_PATTERN) ?? []).map(normalizeCode);
      isInside = false;
      return;
    }
    isInside = isInside || /requisite/i.test(compact);
    if (!isInside) {
      return;
    }
    const codes = (compact.match(CODE_PATTERN) ?? []).map(normalizeCode);
    titles.forEach((title) => {
      const known = relations.get(title) ?? new Set();
      codes.forEach((code) => known.add(code));
      relations.set(title, known);
    });
  });
  return relations;
}

// Môn tự chọn: quan hệ ghi trong JSON phải đúng bằng phần chữ, chỗ lệch phải có ghi chú.
function checkElectives(faculty, relations) {
  faculty.programs.forEach((program) => {
    const electives = program.electives ?? [];
    electives.forEach((elective) => {
      const expected = relations.get(elective.code) ?? new Set();
      const actual = new Set([...elective.prerequisites, ...elective.corequisites]);
      const missing = [...expected].filter((code) => code !== elective.code && !actual.has(code));
      const extra = [...actual].filter((code) => !expected.has(code));
      if (missing.length > 0 && !elective.note) {
        problems.push(`${program.id}: tự chọn ${elective.code} THIẾU ${missing.join(', ')}`);
      }
      if (extra.length > 0) {
        notices.add(`Nhắc: tự chọn ${elective.code} có ${extra.join(', ')} nhưng phần chữ không ghi mã`);
      }
    });
  });
}

function checkAgainstHandbook(faculty, relations) {
  faculty.programs.forEach((program) => {
    const courses = program.curriculum.semesters.flatMap((semester) => semester.courses);
    const known = new Set(courses.map((course) => course.code));
    courses.forEach((course) => {
      const expected = relations.get(course.code) ?? new Set();
      const actual = new Set([...course.prerequisites, ...course.corequisites]);
      const missing = [...expected].filter((code) => code !== course.code && known.has(code) && !actual.has(code) && !(course.note ?? '').includes(code));
      const extra = [...actual].filter((code) => !expected.has(code));
      if (missing.length > 0) {
        problems.push(`${program.id}: ${course.code} THIẾU ${missing.join(', ')}`);
      }
      if (extra.length > 0) {
        notices.add(`Nhắc: ${course.code} có ${extra.join(', ')} nhưng phần chữ không ghi mã (thường do handbook chỉ ghi tên môn)`);
      }
    });
  });
}

FACULTIES.map(loadFaculty).forEach(checkStructure);
if (facultyId && pdfPath) {
  const lines = await readLines(pdfPath);
  const relations = readHandbookRelations(lines);
  const faculty = loadFaculty(facultyId);
  checkAgainstHandbook(faculty, relations);
  checkElectives(faculty, relations);
}
notices.forEach((notice) => console.log(notice));
problems.forEach((problem) => console.log(problem));
console.log(`Tổng: ${problems.length} chỗ cần xem`);
process.exitCode = problems.length > 0 ? 1 : 0;
