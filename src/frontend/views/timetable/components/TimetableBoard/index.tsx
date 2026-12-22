import type { CSSProperties } from 'react';
import type { TimetableSession } from '~/shared/types/extraction';
import { TIMETABLE_MORNING_LAST_PERIOD, TIMETABLE_PERIOD_TIMES } from '~/shared/constants/timetableGrid';
import type { TimetableBlock } from '~/frontend/types/diagram';
import { DAY_TITLES } from '~/frontend/constants';
import {
  TIMETABLE_BLOCK_CLASS,
  TIMETABLE_CARD_CLASS,
  TIMETABLE_SLOT_BORDER_CLASSES,
  TIMETABLE_SLOT_CLASSES,
} from '~/frontend/views/timetable/constants';
import { buildTimetableBlocks, findTimetableConflicts, getTimetableBounds } from '~/frontend/views/timetable/helpers';

interface TimetableBoardProps {
  term: string | null;
  sessions: TimetableSession[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

const LINE_CELL_CLASS = 'timetable-line-cell';
const DIVIDER_CELL_CLASS = 'timetable-line-cell timetable-line-cell-divider';

function pickCellClass(period: number): string {
  if (period === TIMETABLE_MORNING_LAST_PERIOD) {
    return DIVIDER_CELL_CLASS;
  }
  return LINE_CELL_CLASS;
}

function findTimeText(period: number): string {
  const found = TIMETABLE_PERIOD_TIMES.find((item) => item.period === period);
  if (!found) {
    return '';
  }
  return `${found.start}–${found.end}`;
}

function buildBlockStyle(block: TimetableBlock): CSSProperties {
  return {
    gridColumn: block.dayOfWeek,
    gridRow: `${block.startPeriod + 1} / span ${block.periodCount}`,
  };
}

function buildBlockInnerStyle(block: TimetableBlock): CSSProperties {
  const widthPercent = 100 / block.laneCount;
  const leftPercent = widthPercent * block.lane;
  return {
    left: `calc(${leftPercent}% + 0.25rem)`,
    width: `calc(${widthPercent}% - 0.5rem)`,
  };
}

function pickBlockBorder(block: TimetableBlock, isSelected: boolean): string {
  if (block.isConflict) {
    return 'border-danger border-b-danger';
  }
  if (isSelected) {
    return 'border-primary border-b-primary';
  }
  return TIMETABLE_SLOT_BORDER_CLASSES[block.colorIndex];
}

export function TimetableBoard({ term, sessions, selectedIndex, onSelect }: TimetableBoardProps) {
  const bounds = getTimetableBounds(sessions);
  const conflicts = findTimetableConflicts(sessions);
  const blocks = buildTimetableBlocks(sessions, conflicts);
  const periods = Array.from({ length: bounds.periodCount }, (_unused, index) => index + 1);
  const gridStyle = { '--timetable-day-count': bounds.days.length } as CSSProperties;
  const termText = term ? term.toUpperCase() : '';

  const renderBlock = (block: TimetableBlock) => {
    const isSelected = selectedIndex === block.index;
    const colorClass = TIMETABLE_SLOT_CLASSES[block.colorIndex];
    const borderClass = pickBlockBorder(block, isSelected);
    const ringClass = isSelected ? 'ring-2 ring-primary' : '';
    const innerClass = `absolute inset-y-0 ${TIMETABLE_CARD_CLASS} px-2 flex flex-col items-center justify-center text-center overflow-hidden ${colorClass} ${borderClass} ${ringClass}`;
    const roomText = block.room ? ` - Phòng: ${block.room}` : '';
    const title = `${block.courseCode} ${block.courseName}${roomText} ${block.dateText}`.trim();
    return (
      <div key={`block-${block.index}`} className="relative z-1" style={buildBlockStyle(block)}>
        <button type="button" aria-pressed={isSelected} className={innerClass} style={buildBlockInnerStyle(block)} title={title} onClick={() => onSelect(block.index)}>
          <span className="font-bold text-sm leading-4 line-clamp-3">{block.courseName}</span>
          {block.room && block.periodCount > 1 && <span className="text-xs mt-0.5">Phòng: {block.room}</span>}
          {block.dateText && <span className="text-micro leading-3 mt-0.5">{block.dateText}</span>}
        </button>
      </div>
    );
  };

  return (
    <section className="space-y-3">
      <div className="timetable-paper rounded-card border border-tt-line p-4 sm:p-8 text-tt-text">
        <h2 className="text-center text-3xl sm:text-4xl font-bold uppercase">Thời khóa biểu</h2>
        {termText && <p className="text-center text-base sm:text-lg mt-1">{termText}</p>}
        <div className="mt-6 overflow-x-auto rounded-card border border-tt-line-strong">
          <div className="timetable-grid relative bg-tt-bg" style={gridStyle}>
            <div className="timetable-sticky-backing" style={{ gridColumn: 1, gridRow: `1 / span ${periods.length + 1}` }} aria-hidden="true"></div>
            <div className={`timetable-sticky-col relative ${TIMETABLE_BLOCK_CLASS}`} style={{ gridColumn: 1, gridRow: 1 }}>
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" y1="0" x2="100" y2="100" vectorEffect="non-scaling-stroke" strokeWidth={1} className="stroke-tt-line-strong" />
              </svg>
              <span className="absolute top-1 right-2 text-sm font-bold">Tiết</span>
              <span className="absolute bottom-1 left-2 text-sm font-bold">Ca</span>
            </div>
            {bounds.days.map((day) => (
              <div key={`head-${day}`} className={`${TIMETABLE_BLOCK_CLASS} flex flex-col items-center justify-center font-bold text-sm`} style={{ gridColumn: day, gridRow: 1 }}>
                <span>{DAY_TITLES[day].vi}</span>
                <span>({DAY_TITLES[day].en})</span>
              </div>
            ))}
            {periods.map((period) => {
              const timeText = findTimeText(period);
              return (
                <div key={`label-${period}`} className={`timetable-sticky-col ${TIMETABLE_BLOCK_CLASS} flex flex-col items-center justify-center font-bold text-sm`} style={{ gridColumn: 1, gridRow: period + 1 }}>
                  <span>Tiết {period}</span>
                  {timeText && <span className="text-xs font-normal">{timeText}</span>}
                </div>
              );
            })}
            {periods.flatMap((period) => {
              const cellClass = pickCellClass(period);
              return bounds.days.map((day) => <div key={`cell-${period}-${day}`} className={cellClass} style={{ gridColumn: day, gridRow: period + 1 }}></div>);
            })}
            {blocks.map(renderBlock)}
          </div>
        </div>
      </div>
      {conflicts.length > 0 && (
        <ul role="alert" className="rounded-cell border border-danger-border bg-danger-soft text-danger text-sm px-3 py-2 space-y-1">
          {conflicts.map((conflict) => (
            <li key={`${conflict.firstIndex}-${conflict.secondIndex}`}>{conflict.text}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
