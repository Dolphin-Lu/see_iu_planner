import type { CellRect, Point, RoutingLayout, Segment } from '~/frontend/types/diagram';
import { findColumnIndex } from './findColumnIndex';
import { findGutterLane } from './findGutterLane';
import { findRowLane } from './findRowLane';
import { getGutterSpan } from './getGutterSpan';
import { segmentHitsCell } from './segmentHitsCell';
import { searchRoute } from './searchRoute';
import { simplifyPoints } from './simplifyPoints';

function collectLanesBetween(layout: RoutingLayout, firstGutter: number, lastGutter: number): number[] {
  const lanes: number[] = [];
  for (let gutter = firstGutter; gutter <= lastGutter; gutter += 1) {
    const span = getGutterSpan(layout, gutter);
    lanes.push(...findGutterLane(span));
  }
  return lanes;
}

function collectRowLanes(layout: RoutingLayout, firstColumn: number, lastColumn: number): number[] {
  const lanes: number[] = [];
  for (let index = firstColumn; index <= lastColumn; index += 1) {
    layout.columns[index].gaps.forEach((gap) => {
      lanes.push(...findRowLane(gap));
    });
  }
  return lanes;
}

function sortUnique(values: number[]): number[] {
  const unique = Array.from(new Set(values));
  return unique.sort((first, second) => first - second);
}

function isInside(cell: CellRect, left: number, right: number): boolean {
  const cellRight = cell.left + cell.width;
  return cellRight > left && cell.left < right;
}

// Hai o xep chong lien ke trong cung cot (khong o nao nam giua): noi thang doc qua khe giua hai hang.
function routeStackedNeighbors(from: CellRect, to: CellRect, layout: RoutingLayout): Point[] | null {
  const overlapLeft = Math.max(from.left, to.left);
  const overlapRight = Math.min(from.left + from.width, to.left + to.width);
  if (overlapRight <= overlapLeft) {
    return null;
  }
  const lineX = (overlapLeft + overlapRight) / 2;
  const goingDown = to.top > from.top;
  let startY = from.top;
  let endY = to.top + to.height;
  if (goingDown) {
    startY = from.top + from.height;
    endY = to.top;
  }
  const segment: Segment = { ax: lineX, ay: startY, bx: lineX, by: endY };
  const blocked = layout.cells.some((cell) => segmentHitsCell(segment, cell, 0));
  if (blocked) {
    return null;
  }
  return [
    { x: lineX, y: startY },
    { x: lineX, y: endY },
  ];
}

// Duong noi truc giao tu o nguon sang o dich: chi di trong khe giua cac cot / giua cac hang, khong cat o nao.
// Tra ve cac dinh (da gom diem dau, diem cuoi). `used` la cac doan cua duong da ve, de lech lan tranh chong.
export function routeLink(from: CellRect, to: CellRect, layout: RoutingLayout, used: Segment[], entryOffset: number): Point[] {
  const fromColumn = findColumnIndex(layout, from);
  const toColumn = findColumnIndex(layout, to);
  if (toColumn === fromColumn) {
    const stacked = routeStackedNeighbors(from, to, layout);
    if (stacked) {
      return stacked;
    }
  }
  const exitRight = toColumn >= fromColumn;
  const entryLeft = toColumn > fromColumn;
  let startGutter = fromColumn - 1;
  if (exitRight) {
    startGutter = fromColumn;
  }
  let endGutter = toColumn;
  if (entryLeft) {
    endGutter = toColumn - 1;
  }
  let startX = from.left;
  if (exitRight) {
    startX = from.left + from.width;
  }
  let endX = to.left + to.width;
  if (entryLeft) {
    endX = to.left;
  }
  const startY = from.top + from.height / 2;
  const endY = to.top + to.height / 2 + entryOffset;
  const firstGutter = Math.min(startGutter, endGutter);
  const lastGutter = Math.max(startGutter, endGutter);
  const firstColumn = Math.min(fromColumn, toColumn);
  const lastColumn = Math.max(fromColumn, toColumn);
  const startLanes = findGutterLane(getGutterSpan(layout, startGutter));
  const endLanes = findGutterLane(getGutterSpan(layout, endGutter));
  const xs = sortUnique(collectLanesBetween(layout, firstGutter, lastGutter));
  const ys = sortUnique([...collectRowLanes(layout, firstColumn, lastColumn), startY, endY]);
  const rangeLeft = getGutterSpan(layout, firstGutter).left;
  const rangeRight = getGutterSpan(layout, lastGutter).right;
  const blockers = layout.cells.filter((cell) => cell !== from && cell !== to && isInside(cell, rangeLeft, rangeRight));
  const middle = searchRoute({ xs, ys, startLanes, startX, startY, endLanes, endX, endY, blockers, used });
  const start: Point = { x: startX, y: startY };
  const end: Point = { x: endX, y: endY };
  if (!middle) {
    return simplifyPoints([start, end]);
  }
  return simplifyPoints([start, ...middle, end]);
}
