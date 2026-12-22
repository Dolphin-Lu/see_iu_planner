import { TIMETABLE_CARD_CLASS, TIMETABLE_SLOT_BORDER_CLASSES, TIMETABLE_SLOT_CLASSES } from '~/frontend/views/timetable/constants';
import type { SessionCardInfo } from '~/frontend/types/timetable';

interface SessionCardProps {
  info: SessionCardInfo;
  badgeText: string;
  colorIndex: number;
  onPick: () => void;
}

// Thẻ chọn giữ khi trùng giờ: cùng dáng và màu pastel với thẻ trên lưới.
export function SessionCard({ info, badgeText, colorIndex, onPick }: SessionCardProps) {
  const colorClass = TIMETABLE_SLOT_CLASSES[colorIndex];
  const borderClass = TIMETABLE_SLOT_BORDER_CLASSES[colorIndex];
  const cardClass = `${TIMETABLE_CARD_CLASS} ${colorClass} ${borderClass} w-full min-h-40 p-4 text-left flex flex-col gap-1`;
  const label = `Giữ ${info.courseCode} ${info.courseName}, ${info.dayText}, ${info.periodText}`;

  return (
    <button type="button" aria-label={label} className={cardClass} onClick={onPick}>
      <span className="self-start rounded-button bg-surface px-2 py-0.5 text-xs font-bold text-primary">{badgeText}</span>
      <span className="text-sm font-semibold">{info.courseCode}</span>
      <span className="text-base font-bold leading-5">{info.courseName}</span>
      <span className="text-sm">{info.dayText}</span>
      <span className="text-sm">
        {info.periodText}
        {info.timeText && ` (${info.timeText})`}
      </span>
      {info.roomText && <span className="text-sm">{info.roomText}</span>}
      {info.dateText && <span className="text-xs">{info.dateText}</span>}
    </button>
  );
}
