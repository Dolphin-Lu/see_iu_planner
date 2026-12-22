import type { TimetableSession, UnplacedSession } from '~/shared/types/extraction';

export type MergeOrigin = 'old' | 'new';

export interface MergeItem {
  session: TimetableSession;
  origin: MergeOrigin;
}

export interface ClashPair {
  firstIndex: number;
  secondIndex: number;
}

export type MergeStage = 'idle' | 'term_choice' | 'resolving';

// Ke hoach gop dang chay: buoi moi, buoi chua xep moi, hoc ky moi, va buoi nao trong khay vua duoc dua vao luoi.
export interface MergePlan {
  term: string | null;
  placed: TimetableSession[];
  unplaced: UnplacedSession[];
  removeUnplacedIndex: number | null;
}

// Du lieu ban nhap luu o localStorage (theo MSSV).
export interface StoredTimetableDraft {
  studentId: string;
  term: string | null;
  sessions: TimetableSession[];
  unplaced: UnplacedSession[];
  isDirty: boolean;
}

export interface SessionCardInfo {
  courseCode: string;
  courseName: string;
  dayText: string;
  periodText: string;
  timeText: string;
  roomText: string;
  dateText: string;
}

// Vung che tren anh, toa do chuan hoa 0..1 theo kich thuoc anh.
export interface RedactRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface NormalizedPoint {
  x: number;
  y: number;
}
