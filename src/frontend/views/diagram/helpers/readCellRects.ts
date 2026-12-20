import type { CellRects } from '~/frontend/types/diagram';

// Do vi tri that cua cac o (data-course-code) so voi goc cua canvas.
export function readCellRects(canvas: HTMLElement): CellRects {
  const rects: CellRects = {};
  const canvasBox = canvas.getBoundingClientRect();
  const cells = canvas.querySelectorAll<HTMLElement>('[data-course-code]');
  cells.forEach((cell) => {
    const code = cell.dataset.courseCode;
    if (!code) {
      return;
    }
    const box = cell.getBoundingClientRect();
    rects[code] = {
      left: box.left - canvasBox.left,
      top: box.top - canvasBox.top,
      width: box.width,
      height: box.height,
    };
  });
  return rects;
}
