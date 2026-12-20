import { useMemo, useRef } from 'react';
import type { CurriculumData } from '~/shared/types/extraction';
import { buildArrowItems, buildCourseRelations, buildLinkRoutes } from '~/frontend/views/diagram/helpers';
import { useActiveCourse } from './useActiveCourse';
import { useCellRects } from './useCellRects';

export function useCurriculumDiagram(curriculum: CurriculumData) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const active = useActiveCourse();
  const relations = useMemo(() => buildCourseRelations(curriculum), [curriculum]);
  const rects = useCellRects(canvasRef, curriculum);
  const links = useMemo(() => buildLinkRoutes(relations, rects), [relations, rects]);
  const arrows = useMemo(() => buildArrowItems(links, active.activeCode), [links, active.activeCode]);
  return { canvasRef, active, relations, arrows };
}
