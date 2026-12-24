import { useMemo, useRef, useState } from 'react';
import type { CurriculumCourse, CurriculumData } from '~/shared/types/extraction';
import { addSearchExtras, buildArrowItems, buildCourseRelations, buildLinkRoutes, focusCurriculum } from '~/frontend/views/diagram/helpers';
import { useActiveCourse } from './useActiveCourse';
import { useCellRects } from './useCellRects';

export function useCurriculumDiagram(curriculum: CurriculumData, searchExtras: CurriculumCourse[]) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const active = useActiveCourse();
  const [isShowingAll, setShowingAll] = useState(false);
  const [searchedCode, setSearchedCode] = useState<string | null>(null);

  const searchable = useMemo(() => addSearchExtras(curriculum, searchExtras), [curriculum, searchExtras]);
  const allRelations = useMemo(() => buildCourseRelations(searchable), [searchable]);
  // Môn đang tìm có thể biến mất (gỡ môn tự chọn, đổi sơ đồ): khi đó trở về cả sơ đồ.
  const focusCode = searchedCode !== null && allRelations[searchedCode] ? searchedCode : null;
  const shown = useMemo(() => {
    if (focusCode === null) {
      return curriculum;
    }
    return focusCurriculum(searchable, allRelations, focusCode);
  }, [curriculum, searchable, allRelations, focusCode]);

  const relations = useMemo(() => buildCourseRelations(shown), [shown]);
  const rects = useCellRects(canvasRef, shown);
  const links = useMemo(() => buildLinkRoutes(relations, rects), [relations, rects]);
  const isDrawingAll = isShowingAll || focusCode !== null;
  const arrows = useMemo(() => buildArrowItems(links, active.activeCode, focusCode, isDrawingAll), [links, active.activeCode, focusCode, isDrawingAll]);
  return { canvasRef, active, shown, searchable, relations, allRelations, arrows, isShowingAll, setShowingAll, focusCode, setSearchedCode };
}
