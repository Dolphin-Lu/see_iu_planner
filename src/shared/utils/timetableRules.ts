import {
  TIMETABLE_FIRST_DAY,
  TIMETABLE_FIRST_PERIOD,
  TIMETABLE_LAST_DAY,
  TIMETABLE_LAST_PERIOD,
  TIMETABLE_PERIOD_TIMES,
} from '~/shared/constants/timetableGrid';

// Phan toi thieu cua mot buoi hoc de xet vi tri tren luoi.
export interface PlacedSlot {
  dayOfWeek: number;
  startPeriod: number;
  periodCount: number;
  startDate: string | null;
  endDate: string | null;
}

export function getLastPeriod(slot: { startPeriod: number; periodCount: number }): number {
  return slot.startPeriod + slot.periodCount - 1;
}

export function isSlotInGrid(slot: { dayOfWeek: number; startPeriod: number; periodCount: number }): boolean {
  if (!Number.isInteger(slot.dayOfWeek) || !Number.isInteger(slot.startPeriod) || !Number.isInteger(slot.periodCount)) {
    return false;
  }
  if (slot.dayOfWeek < TIMETABLE_FIRST_DAY || slot.dayOfWeek > TIMETABLE_LAST_DAY) {
    return false;
  }
  if (slot.periodCount < 1) {
    return false;
  }
  if (slot.startPeriod < TIMETABLE_FIRST_PERIOD) {
    return false;
  }
  return getLastPeriod(slot) <= TIMETABLE_LAST_PERIOD;
}

// Thieu ngay bat dau/ket thuc thi coi nhu giao nhau (khong the loai tru).
export function dateRangesOverlap(first: PlacedSlot, second: PlacedSlot): boolean {
  if (!first.startDate || !first.endDate || !second.startDate || !second.endDate) {
    return true;
  }
  if (first.startDate > second.endDate) {
    return false;
  }
  return second.startDate <= first.endDate;
}

// Cung thu, giao tiet, giao ngay: de gio nhau.
export function slotsClash(first: PlacedSlot, second: PlacedSlot): boolean {
  if (first.dayOfWeek !== second.dayOfWeek) {
    return false;
  }
  if (first.startPeriod > getLastPeriod(second)) {
    return false;
  }
  if (second.startPeriod > getLastPeriod(first)) {
    return false;
  }
  return dateRangesOverlap(first, second);
}

// Luoi kin: moi o (thu x tiet) deu co it nhat mot buoi hoc.
export function isTimetableGridFull(slots: PlacedSlot[]): boolean {
  const covered = new Set<string>();
  slots.forEach((slot) => {
    if (!isSlotInGrid(slot)) {
      return;
    }
    const lastPeriod = getLastPeriod(slot);
    for (let period = slot.startPeriod; period <= lastPeriod; period += 1) {
      covered.add(`${slot.dayOfWeek}-${period}`);
    }
  });
  const dayCount = TIMETABLE_LAST_DAY - TIMETABLE_FIRST_DAY + 1;
  const periodCount = TIMETABLE_LAST_PERIOD - TIMETABLE_FIRST_PERIOD + 1;
  return covered.size >= dayCount * periodCount;
}

// "07:30–10:00" cho khoang tiet; rong neu tiet nam ngoai bang gio.
export function formatPeriodRange(startPeriod: number, periodCount: number): string {
  const first = TIMETABLE_PERIOD_TIMES.find((item) => item.period === startPeriod);
  const last = TIMETABLE_PERIOD_TIMES.find((item) => item.period === startPeriod + periodCount - 1);
  if (!first || !last) {
    return '';
  }
  return `${first.start}–${last.end}`;
}
