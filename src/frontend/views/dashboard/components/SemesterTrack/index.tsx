import type { SemesterTrackItem } from '~/frontend/views/dashboard/helpers';

interface SemesterTrackProps {
  items: SemesterTrackItem[];
  percent: number;
  onOpen: (item: SemesterTrackItem) => void;
}

// Đường đi từ năm 1 tới tốt nghiệp: mỗi đoạn một học kỳ, tô cam theo số tín chỉ đã đậu, bấm để tới học kỳ đó.
export function SemesterTrack({ items, percent, onOpen }: SemesterTrackProps) {
  const renderItem = (item: SemesterTrackItem) => {
    const label = `${item.title}: đã đậu ${item.passedCredits}/${item.credits} tín chỉ`;
    const growStyle = { flexGrow: Math.max(item.credits, 1) };
    const fillStyle = { width: `${item.percent}%` };
    return (
      <li key={item.anchor} style={growStyle} className="basis-0 min-w-0">
        <button type="button" data-anchor={item.anchor} title={label} aria-label={label} onClick={() => onOpen(item)} className="group block w-full py-2 text-left">
          <span className="block h-3 rounded-full bg-on-primary/20 group-hover:bg-on-primary/30 overflow-hidden transition">
            <span style={fillStyle} className="block h-3 rounded-full bg-accent transition-all duration-(--duration-base)"></span>
          </span>
          <span className="hidden lg:block mt-2 text-xs text-on-primary-muted group-hover:text-on-primary truncate">{item.title}</span>
        </button>
      </li>
    );
  };

  return (
    <div id="progressBar" role="group" aria-label={`Tiến độ ${percent}%`}>
      <ol className="flex gap-1.5">{items.map(renderItem)}</ol>
    </div>
  );
}
