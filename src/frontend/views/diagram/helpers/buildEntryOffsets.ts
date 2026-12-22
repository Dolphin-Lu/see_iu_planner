import type { CellRects, CourseRelations } from '~/frontend/types/diagram';
import { ENTRY_STEP } from '~/frontend/views/diagram/constants';

// Moi mon tien quyet vao o dich o mot do cao rieng (mon nam cao hon vao cao hon) de cac duong khong de len nhau.
export function buildEntryOffsets(relations: CourseRelations, rects: CellRects): Record<string, number> {
  const offsets: Record<string, number> = {};
  Object.keys(relations).forEach((code) => {
    const sources = relations[code].prerequisites.filter((source) => rects[source]);
    sources.sort((first, second) => rects[first].top - rects[second].top);
    const middle = (sources.length - 1) / 2;
    sources.forEach((source, index) => {
      offsets[`${source}-${code}`] = (index - middle) * ENTRY_STEP;
    });
  });
  return offsets;
}
