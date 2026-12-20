import type { CellRect, CellRects, ColumnSpan, RowGap, RoutingLayout } from '~/frontend/types/diagram';
import { DEFAULT_GUTTER_WIDTH, DEFAULT_ROW_GAP, SAME_COLUMN_RATIO } from '~/frontend/views/diagram/constants';

function centerX(cell: CellRect): number {
  return cell.left + cell.width / 2;
}

function groupIntoColumns(cells: CellRect[]): CellRect[][] {
  const sorted = [...cells].sort((first, second) => centerX(first) - centerX(second));
  const groups: CellRect[][] = [];
  sorted.forEach((cell) => {
    const lastGroup = groups[groups.length - 1];
    if (!lastGroup) {
      groups.push([cell]);
      return;
    }
    const distance = Math.abs(centerX(cell) - centerX(lastGroup[0]));
    if (distance < cell.width * SAME_COLUMN_RATIO) {
      lastGroup.push(cell);
      return;
    }
    groups.push([cell]);
  });
  return groups;
}

function buildGaps(columnCells: CellRect[]): RowGap[] {
  const byTop = [...columnCells].sort((first, second) => first.top - second.top);
  const gaps: RowGap[] = [];
  for (let index = 0; index < byTop.length - 1; index += 1) {
    const upperBottom = byTop[index].top + byTop[index].height;
    const lowerTop = byTop[index + 1].top;
    if (lowerTop > upperBottom) {
      gaps.push({ top: upperBottom, bottom: lowerTop });
    }
  }
  const last = byTop[byTop.length - 1];
  const lastBottom = last.top + last.height;
  gaps.push({ top: lastBottom, bottom: lastBottom + DEFAULT_ROW_GAP });
  return gaps;
}

function buildColumn(columnCells: CellRect[]): ColumnSpan {
  const left = Math.min(...columnCells.map((cell) => cell.left));
  const right = Math.max(...columnCells.map((cell) => cell.left + cell.width));
  const gaps = buildGaps(columnCells);
  return { left, right, gaps };
}

// Chia cac o thanh cot (theo hoanh do) va tim khoang trong giua cac o xep chong trong moi cot.
export function buildRoutingLayout(rects: CellRects): RoutingLayout {
  const cells = Object.values(rects);
  const groups = groupIntoColumns(cells);
  const columns = groups.map(buildColumn);
  let edgeGutterWidth = DEFAULT_GUTTER_WIDTH;
  if (columns.length >= 2) {
    edgeGutterWidth = columns[1].left - columns[0].right;
  }
  return { columns, cells, edgeGutterWidth };
}
