import { CLOCK_MATCH_TOLERANCE_MINUTES, TIMETABLE_PERIOD_TIMES } from '~/shared/constants/timetableGrid';

const WEEKDAY_BY_TEXT: Record<string, number> = {
  '2': 2, hai: 2, mon: 2, monday: 2,
  '3': 3, ba: 3, tue: 3, tues: 3, tuesday: 3,
  '4': 4, tu: 4, wed: 4, weds: 4, wednesday: 4,
  '5': 5, nam: 5, thur: 5, thurs: 5, thursday: 5,
  '6': 6, sau: 6, fri: 6, friday: 6,
  '7': 7, bay: 7, sat: 7, saturday: 7,
  '8': 8, cn: 8, chunhat: 8, sun: 8, sunday: 8,
};

function stripAccents(text: string): string {
  const decomposed = text.normalize('NFD');
  const noMarks = decomposed.replace(/[\u0300-\u036f]/g, '');
  const lowerD = noMarks.replace(/đ/g, 'd');
  return lowerD.replace(/Đ/g, 'D');
}

// Nhan "Hai", "T2", "Thứ 2", "Thu Hai", "Mon", "2", "CN", "Chủ nhật", "Sun"...; khong ro thi tra null.
export function parseWeekday(value: unknown): number | null {
  if (typeof value === 'number') {
    if (Number.isInteger(value) && value >= 2 && value <= 8) {
      return value;
    }
    return null;
  }
  if (typeof value !== 'string') {
    return null;
  }
  const lowered = stripAccents(value).toLowerCase();
  let compact = lowered.replace(/[^a-z0-9]/g, '');
  // "Thứ 8" / "T8" không tồn tại (Chủ nhật phải viết CN): không đoán.
  if (compact === 'thu8' || compact === 't8') {
    return null;
  }
  if (compact.startsWith('thu') && compact.length > 3) {
    compact = compact.slice(3);
  }
  if (/^t[2-8]$/.test(compact)) {
    compact = compact.slice(1);
  }
  const found = WEEKDAY_BY_TEXT[compact];
  if (found === undefined) {
    return null;
  }
  return found;
}

// "07:30", "7h30", "7:30", "7h" -> so phut trong ngay; sai dinh dang tra null.
export function parseClockMinutes(value: unknown): number | null {
  if (typeof value !== 'string') {
    return null;
  }
  const match = /^\s*(\d{1,2})\s*(?::|h|g)\s*(\d{0,2})\s*$/i.exec(value);
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = match[2] === '' ? 0 : Number(match[2]);
  if (hours > 23 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
}

function clockTextToMinutes(text: string): number {
  const parts = text.split(':');
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function findNearestPeriod(minutes: number, edge: 'start' | 'end'): number | null {
  let bestPeriod: number | null = null;
  let bestGap = CLOCK_MATCH_TOLERANCE_MINUTES + 1;
  TIMETABLE_PERIOD_TIMES.forEach((item) => {
    const edgeText = edge === 'start' ? item.start : item.end;
    const gap = Math.abs(clockTextToMinutes(edgeText) - minutes);
    if (gap < bestGap) {
      bestGap = gap;
      bestPeriod = item.period;
    }
  });
  return bestPeriod;
}

export interface PeriodSpan {
  startPeriod: number;
  periodCount: number;
}

// Quy gio dong ho ve tiet gan nhat (lech vai phut van khop); khong khop thi null.
export function clockRangeToPeriods(startText: unknown, endText: unknown): PeriodSpan | null {
  const startMinutes = parseClockMinutes(startText);
  const endMinutes = parseClockMinutes(endText);
  if (startMinutes === null || endMinutes === null) {
    return null;
  }
  const startPeriod = findNearestPeriod(startMinutes, 'start');
  const endPeriod = findNearestPeriod(endMinutes, 'end');
  if (startPeriod === null || endPeriod === null) {
    return null;
  }
  if (endPeriod < startPeriod) {
    return null;
  }
  return { startPeriod, periodCount: endPeriod - startPeriod + 1 };
}
