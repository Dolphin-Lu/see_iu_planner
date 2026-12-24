import type { CurriculumCourse, CurriculumData } from '~/shared/types/extraction';
import type { ElectiveSlot } from '~/frontend/types/diagram';
import { readElectiveSlotCode } from './readElectiveSlotCode';
import { toDiagramCourse } from './toDiagramCourse';

// Thay ô tự chọn bằng môn đã chọn. Môn đã có trong sơ đồ (chọn trùng) thì để ô trống, vì mỗi mã chỉ vẽ được một ô.
export function applyElectiveSlots(curriculum: CurriculumData, major: string, slots: ElectiveSlot[]): CurriculumData {
  const courses = curriculum.semesters.flatMap((semester) => semester.courses);
  const usedCodes = new Set(courses.map((course) => course.code));
  const fillCourse = (course: CurriculumCourse): CurriculumCourse => {
    const slotCode = readElectiveSlotCode(course, major);
    const slot = slots.find((item) => item.slotCode === slotCode);
    const chosen = slot?.options.find((option) => option.code === slot.selectedCode);
    if (!chosen || usedCodes.has(chosen.code)) {
      return course;
    }
    usedCodes.add(chosen.code);
    return toDiagramCourse(chosen);
  };
  const semesters = curriculum.semesters.map((semester) => ({ ...semester, courses: semester.courses.map(fillCourse) }));
  return { ...curriculum, semesters };
}
