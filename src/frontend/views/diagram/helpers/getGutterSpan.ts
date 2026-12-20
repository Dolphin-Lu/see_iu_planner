import type { GutterSpan, RoutingLayout } from '~/frontend/types/diagram';

// Khe doc thu g: nam giua cot g va cot g+1 (g = -1 la khe ngoai cung ben trai, g = n-1 ben phai).
export function getGutterSpan(layout: RoutingLayout, gutterIndex: number): GutterSpan {
  const lastIndex = layout.columns.length - 1;
  if (gutterIndex < 0) {
    const first = layout.columns[0];
    return { left: first.left - layout.edgeGutterWidth, right: first.left };
  }
  if (gutterIndex >= lastIndex) {
    const last = layout.columns[lastIndex];
    return { left: last.right, right: last.right + layout.edgeGutterWidth };
  }
  const leftColumn = layout.columns[gutterIndex];
  const rightColumn = layout.columns[gutterIndex + 1];
  return { left: leftColumn.right, right: rightColumn.left };
}
