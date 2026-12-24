import { getSlotPool } from '~/frontend/utils';
import type { ElectiveCourse, LibraryProgram } from '~/frontend/types/diagram';

// Môn chọn được cho một ô: đúng danh sách của dashboard, tiên quyết ưu tiên theo dữ liệu handbook của sơ đồ.
export function listSlotOptions(program: LibraryProgram, slotCode: string): ElectiveCourse[] {
  const known = program.electives ?? [];
  const pool = getSlotPool(program.major, slotCode);
  return pool.map((item) => {
    const detail = known.find((elective) => elective.code === item.code);
    if (detail) {
      return detail;
    }
    return { code: item.code, name: item.name, credits: item.credits, prerequisites: item.prereq, corequisites: item.coreq, note: null };
  });
}
