import { getSlotSelection } from '~/frontend/utils';
import type { ElectiveSlot, LibraryProgram } from '~/frontend/types/diagram';
import { describeSemester } from './describeSemester';
import { listSlotOptions } from './listSlotOptions';
import { readElectiveSlotCode } from './readElectiveSlotCode';

// Các ô tự chọn của lộ trình kèm môn sinh viên đã chọn. Ngành chưa có danh sách tự chọn thì không có ô nào.
export function listElectiveSlots(program: LibraryProgram, selections: Record<string, string>): ElectiveSlot[] {
  if (!program.electives) {
    return [];
  }
  const slots: ElectiveSlot[] = [];
  program.curriculum.semesters.forEach((semester) => {
    const semesterTitle = describeSemester(semester).title;
    semester.courses.forEach((course) => {
      const slotCode = readElectiveSlotCode(course, program.major);
      if (!slotCode) {
        return;
      }
      const options = listSlotOptions(program, slotCode);
      const selectedCode = getSlotSelection(selections, slotCode);
      slots.push({ slotCode, name: course.name, semesterTitle, selectedCode, options });
    });
  });
  return slots;
}
