import { useMemo } from 'react';
import { useProgressStore } from '~/frontend/store';
import type { ElectiveGroup, LibraryProgram } from '~/frontend/types/diagram';
import { applyElectiveSlots, buildElectiveGroups, findSlotForElective, listElectiveSlots, toDiagramCourse } from '~/frontend/views/diagram/helpers';

// Môn tự chọn của ngành đang xem: đọc và ghi cùng chỗ với dashboard nên chọn ở trang nào cũng hiện ở trang kia.
export function useProgramElectives(program: LibraryProgram) {
  const electives = useProgressStore((state) => state.electives);
  const setMajorElective = useProgressStore((state) => state.setMajorElective);
  const major = program.major;
  const slots = useMemo(() => listElectiveSlots(program, electives[major] ?? {}), [program, electives, major]);
  const curriculum = useMemo(() => applyElectiveSlots(program.curriculum, major, slots), [program, major, slots]);
  const groups = useMemo(() => {
    const courses = curriculum.semesters.flatMap((semester) => semester.courses);
    const usedCodes = courses.map((course) => course.code);
    return buildElectiveGroups(program, slots, usedCodes);
  }, [program, slots, curriculum]);

  // Môn tự chọn chưa đưa lên sơ đồ: vẫn cho tìm để xem tiên quyết trước khi chọn.
  const unpickedCourses = useMemo(() => {
    const shownCodes = curriculum.semesters.flatMap((semester) => semester.courses.map((course) => course.code));
    const seen = new Set(shownCodes);
    const offered = groups.flatMap((group) => group.cards.map((card) => card.elective));
    const rest = offered.filter((elective) => {
      const isNew = !seen.has(elective.code);
      seen.add(elective.code);
      return isNew;
    });
    return rest.map(toDiagramCourse);
  }, [curriculum, groups]);

  // Bấm thẻ: đang trên sơ đồ thì gỡ, chưa có thì đưa vào ô trống.
  const toggleElective = (group: ElectiveGroup, code: string) => {
    const holder = group.slots.find((slot) => slot.selectedCode === code);
    if (holder) {
      setMajorElective(major, holder.slotCode, '');
      return;
    }
    const target = findSlotForElective(group.slots);
    if (target) {
      setMajorElective(major, target.slotCode, code);
    }
  };

  return { curriculum, groups, unpickedCourses, toggleElective };
}
