import type { MergeItem } from '~/frontend/types/timetable';
import { buildSessionCardInfo } from '~/frontend/views/timetable/helpers';
import { SessionCard } from '~/frontend/views/timetable/components/SessionCard';

interface ConflictPickerProps {
  stepText: string;
  clashCount: number;
  first: MergeItem;
  second: MergeItem;
  firstColorIndex: number;
  secondColorIndex: number;
  onKeepFirst: () => void;
  onKeepSecond: () => void;
  onCancel: () => void;
}

function pickBadge(item: MergeItem): string {
  if (item.origin === 'old') {
    return 'Đang có';
  }
  return 'Mới thêm';
}

// Màn chọn kiểu "chọn tướng": tối đa 2 thẻ, bấm thẻ nào thì giữ thẻ đó, thẻ kia bị bỏ.
export function ConflictPicker(props: ConflictPickerProps) {
  const firstInfo = buildSessionCardInfo(props.first.session);
  const secondInfo = buildSessionCardInfo(props.second.session);

  return (
    <section className="space-y-4" aria-live="polite">
      <div className="rounded-cell border border-warning bg-warning-soft text-warning px-3 py-2 space-y-1">
        <p className="font-semibold">Có {props.clashCount} chỗ trùng giờ</p>
        <p className="text-sm">Hai buổi dưới đây đè giờ nhau. Bấm vào thẻ bạn muốn giữ, thẻ còn lại sẽ bị bỏ.</p>
      </div>
      <p className="text-sm font-semibold text-text">Chỗ trùng {props.stepText}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SessionCard info={firstInfo} badgeText={pickBadge(props.first)} colorIndex={props.firstColorIndex} onPick={props.onKeepFirst} />
        <SessionCard info={secondInfo} badgeText={pickBadge(props.second)} colorIndex={props.secondColorIndex} onPick={props.onKeepSecond} />
      </div>
      <button type="button" onClick={props.onCancel} className="h-10 px-4 rounded-button border border-border-strong text-sm font-semibold text-text hover:bg-surface-muted transition">
        Hủy, quay lại bảng soát
      </button>
    </section>
  );
}
