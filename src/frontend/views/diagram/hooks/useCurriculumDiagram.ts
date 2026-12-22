import { useMemo, useRef, useState } from 'react';
import type { CurriculumData } from '~/shared/types/extraction';
import { buildArrowItems, buildCourseRelations, buildLinkRoutes } from '~/frontend/views/diagram/helpers';
import { useActiveCourse } from './useActiveCourse';
import { useCellRects } from './useCellRects';

export function useCurriculumDiagram(curriculum: CurriculumData) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const active = useActiveCourse();
  const [isShowingAll, setShowingAll] = useState(false);
  const relations = useMemo(() => buildCourseRelations(curriculum), [curriculum]);
  const rects = useCellRects(canvasRef, curriculum);
  const links = useMemo(() => buildLinkRoutes(relations, rects), [relations, rects]);
  const arrows = useMemo(() => buildArrowItems(links, active.activeCode, isShowingAll), [links, active.activeCode, isShowingAll]);
  return { canvasRef, active, relations, arrows, isShowingAll, setShowingAll };
}
