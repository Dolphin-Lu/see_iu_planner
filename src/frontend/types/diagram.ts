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
  courseName: string;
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
