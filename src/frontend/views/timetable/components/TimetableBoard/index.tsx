import type { CSSProperties } from 'react';
import type { TimetableData } from '~/shared/types/extraction';
import type { TimetableBlock } from '~/frontend/types/diagram';
import { DAY_TITLES } from '~/frontend/constants';
import { MORNING_LAST_PERIOD, TIMETABLE_SLOT_CLASSES } from '~/frontend/views/timetable/constants';
import { buildTimetableBlocks, findTimetableConflicts, getTimetableBounds } from '~/frontend/views/timetable/helpers';

interface TimetableBoardProps {
  timetable: TimetableData;
}

const MORNING_LINE_CLASS = 'border-b-2 border-tt-line-strong';
const THIN_LINE_CLASS = 'border-b border-tt-line';

function pickRowLine(period: number): string {
  if (period === MORNING_LAST_PERIOD) {
    return MORNING_LINE_CLASS;
  }
  return THIN_LINE_CLASS;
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

function renderBlock(block: TimetableBlock) {
  const colorClass = TIMETABLE_SLOT_CLASSES[block.colorIndex];
  const borderClass = block.isConflict ? 'border-2 border-danger' : 'border border-transparent';
  const innerClass = `absolute top-1 bottom-1 rounded-card shadow-sm px-2 flex flex-col items-center justify-center text-center overflow-hidden text-tt-text ${colorClass} ${borderClass}`;
  const outerStyle = buildBlockStyle(block);
  const innerStyle = buildBlockInnerStyle(block);
  const title = block.room ? `${block.courseName} - Phòng: ${block.room}` : block.courseName;
  return (
    <div key={`block-${block.index}`} className="relative z-1" style={outerStyle}>
      <div className={innerClass} style={innerStyle} title={title}>
        <p className="font-bold text-sm leading-4 line-clamp-3">{block.courseName}</p>
        {block.room && <p className="text-xs mt-0.5">Phòng: {block.room}</p>}
      </div>
    </div>
  );
}

export function TimetableBoard({ timetable }: TimetableBoardProps) {
  const sessions = timetable.sessions;
  const bounds = getTimetableBounds(sessions);
  const conflicts = findTimetableConflicts(sessions);
  const blocks = buildTimetableBlocks(sessions, conflicts);
  const periods = Array.from({ length: bounds.periodCount }, (_unused, index) => index + 1);
  const gridStyle = { '--timetable-day-count': bounds.days.length } as CSSProperties;
  const termText = timetable.term ? timetable.term.toUpperCase() : '';

  return (
    <section className="space-y-3">
      <div className="timetable-paper rounded-card border border-tt-line p-4 sm:p-8 text-tt-text">
        <h2 className="text-center text-3xl sm:text-4xl font-bold uppercase">Thời khóa biểu</h2>
        {termText && <p className="text-center text-base sm:text-lg mt-1">{termText}</p>}
        <div className="mt-6 overflow-x-auto rounded-card border border-tt-line-strong">
          <div className="timetable-grid relative bg-tt-bg" style={gridStyle}>
            <div className="timetable-sticky-col relative bg-tt-header-bg border-r border-b border-tt-line-strong" style={{ gridColumn: 1, gridRow: 1 }}>
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" y1="0" x2="100" y2="100" vectorEffect="non-scaling-stroke" strokeWidth={1} className="stroke-tt-line-strong" />
              </svg>
              <span className="absolute top-1 right-2 text-sm font-bold">Tiết</span>
              <span className="absolute bottom-1 left-2 text-sm font-bold">Ca</span>
            </div>
            {bounds.days.map((day) => (
              <div key={`head-${day}`} className="bg-tt-header-bg border-r border-b border-tt-line-strong flex flex-col items-center justify-center font-bold text-sm" style={{ gridColumn: day, gridRow: 1 }}>
                <span>{DAY_TITLES[day].vi}</span>
                <span>({DAY_TITLES[day].en})</span>
              </div>
            ))}
            {periods.map((period) => {
              const lineClass = pickRowLine(period);
              return (
                <div key={`label-${period}`} className={`timetable-sticky-col bg-tt-header-bg border-r border-tt-line-strong flex items-center justify-center font-bold text-sm ${lineClass}`} style={{ gridColumn: 1, gridRow: period + 1 }}>
                  Tiết {period}
                </div>
              );
            })}
            {periods.flatMap((period) => {
              const lineClass = pickRowLine(period);
              return bounds.days.map((day) => (
                <div key={`cell-${period}-${day}`} className={`border-r border-tt-line ${lineClass}`} style={{ gridColumn: day, gridRow: period + 1 }}></div>
              ));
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
