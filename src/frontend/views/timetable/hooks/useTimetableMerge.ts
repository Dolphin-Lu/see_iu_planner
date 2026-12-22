import { useCallback, useRef, useState } from 'react';
import type { ExtractionData, TimetableSession, UnplacedSession } from '~/shared/types/extraction';
import { useTimetableDraftStore } from '~/frontend/store';
import type { ClashPair, MergeItem, MergePlan, MergeStage } from '~/frontend/types/timetable';
import { assignSlotColors } from '~/frontend/views/timetable/helpers/assignSlotColors';
import { buildMergeItems, findClashPairs, removeMergeItem, splitPlaceable, termsDiffer, unplacedToSession } from '~/frontend/views/timetable/helpers';

export interface ClashView {
  first: MergeItem;
  second: MergeItem;
  firstColorIndex: number;
  secondColorIndex: number;
  stepText: string;
  clashCount: number;
}

export interface UseTimetableMergeResult {
  stage: MergeStage;
  currentTerm: string;
  newTerm: string;
  clash: ClashView | null;
  begin: (data: ExtractionData | null) => void;
  beginFromTray: (index: number) => void;
  chooseMerge: () => void;
  chooseStartNew: () => void;
  keepFirst: () => void;
  keepSecond: () => void;
  cancel: () => void;
}

function buildClashView(items: MergeItem[], pairs: ClashPair[], resolvedCount: number): ClashView | null {
  const pair = pairs[0];
  if (!pair) {
    return null;
  }
  const colors = assignSlotColors(items.map((item) => item.session));
  const first = items[pair.firstIndex];
  const second = items[pair.secondIndex];
  const clashCount = resolvedCount + pairs.length;
  return {
    first,
    second,
    firstColorIndex: colors[first.session.courseCode],
    secondColorIndex: colors[second.session.courseCode],
    stepText: `${resolvedCount + 1}/${clashCount}`,
    clashCount,
  };
}

// Gộp buổi mới vào BẢN NHÁP (cache trình duyệt): hỏi khi khác học kỳ, rồi cho chọn thẻ ở từng chỗ trùng. Chưa ghi gì xuống DB.
export function useTimetableMerge(onDone: () => void): UseTimetableMergeResult {
  const [stage, setStage] = useState<MergeStage>('idle');
  const [items, setItems] = useState<MergeItem[]>([]);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [newTerm, setNewTerm] = useState('');
  const planRef = useRef<MergePlan | null>(null);
  const keepOldRef = useRef(true);

  const finish = useCallback(
    (finalItems: MergeItem[]) => {
      const plan = planRef.current;
      if (!plan) return;
      const draft = useTimetableDraftStore.getState();
      const keepOld = keepOldRef.current;
      const oldUnplaced = keepOld ? draft.unplaced : [];
      const keptUnplaced = oldUnplaced.filter((_item, position) => position !== plan.removeUnplacedIndex);
      const mergedTerm = keepOld ? (draft.term ?? plan.term) : plan.term;
      const sessions: TimetableSession[] = finalItems.map((item) => item.session);
      const unplaced: UnplacedSession[] = [...keptUnplaced, ...plan.unplaced];
      draft.replaceDraft(mergedTerm, sessions, unplaced);
      planRef.current = null;
      setItems([]);
      setStage('idle');
      onDone();
    },
    [onDone],
  );

  const settle = useCallback(
    (nextItems: MergeItem[], nextResolved: number) => {
      const pairs = findClashPairs(nextItems);
      if (pairs.length === 0) {
        finish(nextItems);
        return;
      }
      setItems(nextItems);
      setResolvedCount(nextResolved);
      setStage('resolving');
    },
    [finish],
  );

  const startResolving = useCallback(
    (keepOld: boolean) => {
      const plan = planRef.current;
      if (!plan) return;
      keepOldRef.current = keepOld;
      const draft = useTimetableDraftStore.getState();
      const existing = keepOld ? draft.sessions : [];
      const mergeItems = buildMergeItems(existing, plan.placed);
      settle(mergeItems, 0);
    },
    [settle],
  );

  const begin = useCallback(
    (data: ExtractionData | null) => {
      const timetable = data?.timetable;
      if (!timetable) return;
      const split = splitPlaceable(timetable.sessions);
      const incomingUnplaced = timetable.unplaced ?? [];
      const unplaced = [...incomingUnplaced, ...split.outside];
      planRef.current = { term: timetable.term, placed: split.placed, unplaced, removeUnplacedIndex: null };
      const draft = useTimetableDraftStore.getState();
      const hasOld = draft.sessions.length > 0;
      if (hasOld && termsDiffer(draft.term, timetable.term)) {
        setNewTerm(timetable.term ?? '');
        setStage('term_choice');
        return;
      }
      startResolving(true);
    },
    [startResolving],
  );

  // Đưa một buổi trong khay vào lưới: cũng đi qua kiểm trùng như lúc dán thêm.
  const beginFromTray = useCallback(
    (index: number) => {
      const draft = useTimetableDraftStore.getState();
      const item = draft.unplaced[index];
      if (!item) return;
      const session = unplacedToSession(item);
      planRef.current = { term: draft.term, placed: [session], unplaced: [], removeUnplacedIndex: index };
      startResolving(true);
    },
    [startResolving],
  );

  const chooseMerge = useCallback(() => {
    startResolving(true);
  }, [startResolving]);

  const chooseStartNew = useCallback(() => {
    startResolving(false);
  }, [startResolving]);

  const pickKeep = useCallback(
    (isFirstKept: boolean) => {
      const pairs = findClashPairs(items);
      const pair = pairs[0];
      if (!pair) return;
      const dropIndex = isFirstKept ? pair.secondIndex : pair.firstIndex;
      const next = removeMergeItem(items, dropIndex);
      settle(next, resolvedCount + 1);
    },
    [items, resolvedCount, settle],
  );

  const keepFirst = useCallback(() => pickKeep(true), [pickKeep]);
  const keepSecond = useCallback(() => pickKeep(false), [pickKeep]);

  const cancel = useCallback(() => {
    planRef.current = null;
    setItems([]);
    setResolvedCount(0);
    setStage('idle');
  }, []);

  const pairs = findClashPairs(items);
  const clash = stage === 'resolving' ? buildClashView(items, pairs, resolvedCount) : null;
  const currentTerm = useTimetableDraftStore.getState().term ?? '';

  return { stage, currentTerm, newTerm, clash, begin, beginFromTray, chooseMerge, chooseStartNew, keepFirst, keepSecond, cancel };
}
