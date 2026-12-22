// Khung thoi khoa bieu dung chung FE/BE: Thu Hai (2) den Chu nhat (8), tiet 1 den 12.
export const TIMETABLE_FIRST_DAY = 2;
export const TIMETABLE_LAST_DAY = 8;
export const TIMETABLE_FIRST_PERIOD = 1;
export const TIMETABLE_LAST_PERIOD = 12;
export const TIMETABLE_MORNING_LAST_PERIOD = 6;
// Lech toi da (phut) khi quy gio dong ho ve tiet gan nhat.
export const CLOCK_MATCH_TOLERANCE_MINUTES = 30;

export interface PeriodTime {
  period: number;
  start: string;
  end: string;
  // Tiet 1 chi ap dung cho mot so hoc phan dac biet.
  isSpecial: boolean;
}

export const TIMETABLE_PERIOD_TIMES: PeriodTime[] = [
  { period: 1, start: '06:40', end: '07:30', isSpecial: true },
  { period: 2, start: '07:30', end: '08:20', isSpecial: false },
  { period: 3, start: '08:20', end: '09:10', isSpecial: false },
  { period: 4, start: '09:10', end: '10:00', isSpecial: false },
  { period: 5, start: '10:00', end: '10:50', isSpecial: false },
  { period: 6, start: '10:50', end: '11:40', isSpecial: false },
  { period: 7, start: '12:30', end: '13:20', isSpecial: false },
  { period: 8, start: '13:20', end: '14:10', isSpecial: false },
  { period: 9, start: '14:10', end: '15:00', isSpecial: false },
  { period: 10, start: '15:00', end: '15:50', isSpecial: false },
  { period: 11, start: '15:50', end: '16:40', isSpecial: false },
  { period: 12, start: '16:40', end: '17:30', isSpecial: false },
];
