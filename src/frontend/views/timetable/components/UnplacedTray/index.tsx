import type { UnplacedSession } from '~/shared/types/extraction';
import { MAX_CODE_LENGTH } from '~/shared/constants/courseCode';
import { TIMETABLE_FIRST_DAY, TIMETABLE_LAST_DAY, TIMETABLE_LAST_PERIOD } from '~/shared/constants/timetableGrid';
import { getDayLabel, parseBoundedInt } from '~/frontend/utils';
import { formatSessionDates, getUnplacedBlocker } from '~/frontend/views/timetable/helpers';

interface UnplacedTrayProps {
  items: UnplacedSession[];
  onEdit: (index: number, patch: Partial<UnplacedSession>) => void;
  onPlace: (index: number) => void;
  onRemove: (index: number) => void;
}

const INPUT_CLASS = 'h-10 w-full rounded-button border border-border bg-surface px-2 text-sm text-text';
const DAY_OPTIONS: number[] = Array.from({ length: TIMETABLE_LAST_DAY - TIMETABLE_FIRST_DAY + 1 }, (_unused, offset) => TIMETABLE_FIRST_DAY + offset);
const MAX_PERIOD_INPUT = 16;

function describeClock(item: UnplacedSession): string {
  if (item.startTime && item.endTime) {
    return `Giờ ghi trong file: ${item.startTime}–${item.endTime}`;
  }
  if (item.startTime) {
    return `Giờ ghi trong file: ${item.startTime}`;
  }
  return '';
}

function TrayRow(props: { item: UnplacedSession; index: number; onEdit: UnplacedTrayProps['onEdit']; onPlace: (index: number) => void; onRemove: (index: number) => void }) {
  const { item, index } = props;
  const blocker = getUnplacedBlocker(item);
  const clockText = describeClock(item);
  const dateText = formatSessionDates(item.startDate, item.endDate);
  const label = item.courseCode || `buổi ${index + 1}`;
  const dayValue = item.dayOfWeek === null ? '' : String(item.dayOfWeek);

  const handleDay = (value: string) => {
    if (value === '') {
      props.onEdit(index, { dayOfWeek: null });
      return;
    }
    const day = parseBoundedInt(value, TIMETABLE_FIRST_DAY, TIMETABLE_LAST_DAY, TIMETABLE_FIRST_DAY);
    props.onEdit(index, { dayOfWeek: day });
  };

  const handleStart = (value: string) => {
    if (value === '') {
      props.onEdit(index, { startPeriod: null });
      return;
    }
    const period = parseBoundedInt(value, 1, MAX_PERIOD_INPUT, 1);
    props.onEdit(index, { startPeriod: period });
  };

  const handleCount = (value: string) => {
    if (value === '') {
      props.onEdit(index, { periodCount: null });
      return;
    }
    const count = parseBoundedInt(value, 1, MAX_PERIOD_INPUT, 1);
    props.onEdit(index, { periodCount: count });
  };

  const handleCode = (value: string) => {
    const cleaned = value.replace(/\s/g, '').toUpperCase();
    props.onEdit(index, { courseCode: cleaned });
  };

  return (
    <li className="rounded-cell border border-warning bg-warning-soft p-3 space-y-2">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-text">{item.courseName || item.courseCode || `Buổi ${index + 1}`}</p>
        <p className="text-xs text-warning">Lý do: {item.reason}</p>
        {clockText && <p className="text-xs text-text-muted">{clockText}</p>}
        {dateText && <p className="text-xs text-text-muted">{dateText}</p>}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <input aria-label={`Mã môn ${label}`} placeholder="Mã môn" maxLength={MAX_CODE_LENGTH} className={INPUT_CLASS} value={item.courseCode} onChange={(event) => handleCode(event.target.value)} />
        <select aria-label={`Thứ ${label}`} className={INPUT_CLASS} value={dayValue} onChange={(event) => handleDay(event.target.value)}>
          <option value="">Chọn thứ</option>
          {DAY_OPTIONS.map((day) => (
            <option key={day} value={day}>
              {getDayLabel(day)}
            </option>
          ))}
        </select>
        <input aria-label={`Tiết bắt đầu ${label}`} type="number" min={1} max={TIMETABLE_LAST_PERIOD} placeholder="Tiết bắt đầu" className={INPUT_CLASS} value={item.startPeriod ?? ''} onChange={(event) => handleStart(event.target.value)} />
        <input aria-label={`Số tiết ${label}`} type="number" min={1} max={TIMETABLE_LAST_PERIOD} placeholder="Số tiết" className={INPUT_CLASS} value={item.periodCount ?? ''} onChange={(event) => handleCount(event.target.value)} />
        <div className="flex gap-2">
          <button type="button" disabled={blocker !== null} title={blocker ?? ''} onClick={() => props.onPlace(index)} className="h-10 flex-1 px-3 rounded-button bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold transition disabled:opacity-50">
            Đưa vào lưới
          </button>
          <button type="button" aria-label={`Bỏ ${label}`} onClick={() => props.onRemove(index)} className="h-10 px-3 rounded-button border border-danger-border text-danger text-xs font-semibold hover:bg-danger-soft transition">
            Bỏ
          </button>
        </div>
      </div>
      {blocker && <p className="text-xs text-text-muted">{blocker}</p>}
    </li>
  );
}

export function UnplacedTray({ items, onEdit, onPlace, onRemove }: UnplacedTrayProps) {
  if (items.length === 0) {
    return null;
  }
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-lg font-bold text-text">Chưa xếp được ({items.length})</h3>
        <p className="text-sm text-text-muted">Các buổi này thiếu hoặc mơ hồ thứ/tiết. Sửa tay rồi bấm Đưa vào lưới; nếu trùng giờ sẽ có màn chọn thẻ.</p>
      </div>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <TrayRow key={index} item={item} index={index} onEdit={onEdit} onPlace={onPlace} onRemove={onRemove} />
        ))}
      </ul>
    </section>
  );
}
