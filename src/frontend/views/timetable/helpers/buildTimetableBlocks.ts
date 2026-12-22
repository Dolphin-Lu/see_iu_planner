import type { TimetableSession } from '~/shared/types/extraction';
import type { TimetableBlock, TimetableConflict } from '~/frontend/types/diagram';
import { assignSlotColors } from './assignSlotColors';
import { formatSessionDates } from './formatSessionDates';
import { getOverlapRange } from './sessionsOverlap';

function collectLanes(sessions: TimetableSession[]): number[] {
  const lanes: number[] = [];
  sessions.forEach((session, index) => {
    const used: number[] = [];
    for (let other = 0; other < index; other += 1) {
      const range = getOverlapRange(session, sessions[other]);
      if (range) {
        used.push(lanes[other]);
      }
    }
    let lane = 0;
    while (used.includes(lane)) {
      lane += 1;
    }
    lanes.push(lane);
  });
  return lanes;
}

function countLanes(sessions: TimetableSession[], lanes: number[], index: number): number {
  let highest = lanes[index];
  sessions.forEach((other, otherIndex) => {
    const range = getOverlapRange(sessions[index], other);
    if (range && lanes[otherIndex] > highest) {
      highest = lanes[otherIndex];
    }
  });
  return highest + 1;
}

// Khoi dat vao luoi; hai buoi trung nhau chia doi chieu ngang de thay ca hai.
export function buildTimetableBlocks(sessions: TimetableSession[], conflicts: TimetableConflict[]): TimetableBlock[] {
  const colors = assignSlotColors(sessions);
  const lanes = collectLanes(sessions);
  const conflictIndexes = new Set<number>();
  conflicts.forEach((conflict) => {
    conflictIndexes.add(conflict.firstIndex);
    conflictIndexes.add(conflict.secondIndex);
  });
  return sessions.map((session, index) => ({
    index,
    courseCode: session.courseCode,
    courseName: session.courseName,
    dateText: formatSessionDates(session.startDate, session.endDate),
    room: session.room,
    dayOfWeek: session.dayOfWeek,
    startPeriod: session.startPeriod,
    periodCount: session.periodCount,
    lane: lanes[index],
    laneCount: countLanes(sessions, lanes, index),
    colorIndex: colors[session.courseCode],
    isConflict: conflictIndexes.has(index),
  }));
}
