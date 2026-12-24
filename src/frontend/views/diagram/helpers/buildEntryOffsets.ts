import type { CellRects, CourseRelations } from '~/frontend/types/diagram';
import { ENTRY_EDGE_MARGIN, ENTRY_STEP } from '~/frontend/views/diagram/constants';

// Nhieu duong vao mot o thap thi chia deu trong chieu cao o, khong de duong nao lot ra ngoai.
function pickEntryStep(count: number, cellHeight: number): number {
  if (count < 2) {
    return 0;
  }
  const usable = cellHeight - ENTRY_EDGE_MARGIN * 2;
  return Math.min(ENTRY_STEP, usable / (count - 1));
}

// Moi mon tien quyet hoac hoc truoc vao o dich o mot do cao rieng (mon nam cao hon vao cao hon) de cac duong khong de len nhau.
export function buildEntryOffsets(relations: CourseRelations, rects: CellRects): Record<string, number> {
  const offsets: Record<string, number> = {};
  Object.keys(relations).forEach((code) => {
    const target = rects[code];
    if (!target) {
      return;
    }
    const incoming = [...relations[code].prerequisites, ...relations[code].previousCourses];
    const sources = incoming.filter((source) => rects[source]);
    sources.sort((first, second) => rects[first].top - rects[second].top);
    const step = pickEntryStep(sources.length, target.height);
    const middle = (sources.length - 1) / 2;
    sources.forEach((source, index) => {
      offsets[`${source}-${code}`] = (index - middle) * step;
    });
  });
  return offsets;
}
