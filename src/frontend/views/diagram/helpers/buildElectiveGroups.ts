import { isGeneralSlot } from '~/frontend/utils';
import type { ElectiveCardItem, ElectiveCourse, ElectiveGroup, ElectiveSlot, LibraryProgram } from '~/frontend/types/diagram';
import { GENERAL_ELECTIVES_RULE, GENERAL_ELECTIVES_TITLE, LIBRARY_ELECTIVES_TITLE } from '~/frontend/views/diagram/constants';

function buildCard(elective: ElectiveCourse, slots: ElectiveSlot[], usedCodes: string[]): ElectiveCardItem {
  const holder = slots.find((slot) => slot.selectedCode === elective.code);
  if (holder) {
    return { elective, state: 'picked', semesterTitle: holder.semesterTitle };
  }
  if (usedCodes.includes(elective.code)) {
    return { elective, state: 'inRoute', semesterTitle: '' };
  }
  const isOffered = slots.some((slot) => slot.options.some((option) => option.code === elective.code));
  const state = isOffered ? 'free' : 'unavailable';
  return { elective, state, semesterTitle: '' };
}

function buildGroup(title: string, rule: string, slots: ElectiveSlot[], electives: ElectiveCourse[], usedCodes: string[]): ElectiveGroup {
  const pickedCount = slots.filter((slot) => slot.selectedCode !== '').length;
  const cards = electives.map((elective) => buildCard(elective, slots, usedCodes));
  return { title, rule, slots, pickedCount, cards };
}

// Hai nhóm thẻ: tự chọn của ngành và tự chọn chung, mỗi nhóm chỉ lấp vào ô của nhóm đó.
export function buildElectiveGroups(program: LibraryProgram, slots: ElectiveSlot[], usedCodes: string[]): ElectiveGroup[] {
  const majorSlots = slots.filter((slot) => !isGeneralSlot(slot.slotCode));
  const generalSlots = slots.filter((slot) => isGeneralSlot(slot.slotCode));
  const generalElectives = generalSlots[0]?.options ?? [];
  const majorGroup = buildGroup(LIBRARY_ELECTIVES_TITLE, program.electiveRule ?? '', majorSlots, program.electives ?? [], usedCodes);
  const generalGroup = buildGroup(GENERAL_ELECTIVES_TITLE, GENERAL_ELECTIVES_RULE, generalSlots, generalElectives, usedCodes);
  return [majorGroup, generalGroup].filter((group) => group.slots.length > 0);
}
