import type { CurriculumData } from '~/shared/types/extraction';
export interface CellRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type CellRects = Record<string, CellRect>;

export interface CourseRelation {
  prerequisites: string[];
  corequisites: string[];
  unlocks: string[];
}

export type CourseRelations = Record<string, CourseRelation>;

export type CellRole = 'idle' | 'active' | 'prerequisite' | 'corequisite' | 'unlock' | 'dimmed';

export type CellStatus = 'none' | 'passed' | 'failed';

export type ArrowKind = 'prerequisite' | 'corequisite';

export type ArrowEmphasis = 'normal' | 'highlight' | 'faint' | 'hidden';

export interface ArrowItem {
  key: string;
  kind: ArrowKind;
  fromCode: string;
  toCode: string;
  path: string;
  midX: number;
  midY: number;
  emphasis: ArrowEmphasis;
}

export interface LinkGeometry {
  path: string;
  midX: number;
  midY: number;
  isStraight: boolean;
}

export interface Point {
  x: number;
  y: number;
}

export interface Segment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

export interface RowGap {
  top: number;
  bottom: number;
}

export interface ColumnSpan {
  left: number;
  right: number;
  gaps: RowGap[];
}

export interface RoutingLayout {
  columns: ColumnSpan[];
  cells: CellRect[];
  edgeGutterWidth: number;
}

export interface GutterSpan {
  left: number;
  right: number;
}

export interface RouteSearchInput {
  xs: number[];
  ys: number[];
  startLanes: number[];
  startX: number;
  startY: number;
  endLanes: number[];
  endX: number;
  endY: number;
  blockers: CellRect[];
  used: Segment[];
}

export interface LinkRoute extends LinkGeometry {
  key: string;
  kind: ArrowKind;
  fromCode: string;
  toCode: string;
  isFar: boolean;
}

export interface TimetableConflict {
  firstIndex: number;
  secondIndex: number;
  text: string;
}

export interface TimetableBlock {
  index: number;
  courseCode: string;
  courseName: string;
  dateText: string;
  room: string | null;
  dayOfWeek: number;
  startPeriod: number;
  periodCount: number;
  lane: number;
  laneCount: number;
  colorIndex: number;
  isConflict: boolean;
}

export type StartTab = 'file' | 'paste';

export type DiagramScreen = 'start' | 'review' | 'view';

export type SemesterItem =
  | { type: 'single'; courseIndex: number }
  | { type: 'group'; label: string; courseIndexes: number[] };

export interface LibraryProgramInfo {
  id: string;
  major: string;
  name: string;
  track: string | null;
}

export interface LibraryFaculty {
  id: string;
  name: string;
  source: string;
  trackLabel: string;
  programs: LibraryProgramInfo[];
}

export interface LibraryProgram extends LibraryProgramInfo {
  totalCredits: number;
  // Điều kiện handbook ghi bằng chữ (tín chỉ tối thiểu, chứng chỉ), không vẽ được thành đường nối.
  conditions: string[];
  curriculum: CurriculumData;
}

export interface LibraryData {
  programs: LibraryProgram[];
}

export interface LibrarySelection {
  facultyId: string;
  major: string;
  track: string | null;
}

export interface SelectOption {
  value: string;
  label: string;
}

// Quan hệ nhặt từ phần mô tả môn trong PDF, tra theo mã môn.
export type RequisiteKind = 'prerequisites' | 'corequisites';

// Dòng không ghi mã môn, chỉ có chữ (thường là tên môn).
export interface RequisiteNote {
  kind: RequisiteKind;
  text: string;
}

export interface RequisiteEntry {
  prerequisites: string[];
  corequisites: string[];
  notes: RequisiteNote[];
}

export type RequisiteMap = Record<string, RequisiteEntry>;
