import type { CourseCategory } from '~/shared/types/extraction';
import { CATEGORY_LABELS } from '~/frontend/constants';
import { CATEGORY_ICON_CLASS, LEGEND_TITLE, PREVIOUS_DASH } from '~/frontend/views/diagram/constants';

interface DiagramLegendProps {
  hasPrevious: boolean;
  categories: CourseCategory[];
}

function renderLineSample(dashArray: string | undefined) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 8" className="w-8 h-2 shrink-0">
      <line x1={0} y1={4} x2={32} y2={4} strokeWidth={2} strokeDasharray={dashArray} className="stroke-info" />
    </svg>
  );
}

export function DiagramLegend({ hasPrevious, categories }: DiagramLegendProps) {
  return (
    <div className="space-y-2 text-xs text-text-muted">
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {categories.map((category) => (
          <li key={category} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-full ${CATEGORY_ICON_CLASS[category]}`}></span>
            {CATEGORY_LABELS[category]}
          </li>
        ))}
      </ul>
    <details>
      <summary className="w-fit py-1 font-semibold text-text cursor-pointer">{LEGEND_TITLE}</summary>
      <div className="pt-2 space-y-2">
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        <li className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-cell border-2 border-dashed border-danger"></span>
          Môn đang chọn
        </li>
        <li className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-cell border-2 border-dashed border-info"></span>
          Môn tiên quyết
        </li>
        <li className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-cell border-2 border-dashed border-corequisite"></span>
          Môn song hành (SH)
        </li>
        {hasPrevious && (
          <>
            <li className="flex items-center gap-1.5">
              {renderLineSample(undefined)}
              Nét liền: phải đậu trước
            </li>
            <li className="flex items-center gap-1.5">
              {renderLineSample(PREVIOUS_DASH)}
              Nét đứt: phải học trước, không cần đậu
            </li>
          </>
        )}
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="w-4 h-4 rounded-cell border bg-success-soft border-success-border text-success text-micro leading-none flex items-center justify-center font-bold">✓</span>
          Đã đậu
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="w-4 h-4 rounded-cell border bg-danger-soft border-danger-border text-danger text-micro leading-none flex items-center justify-center font-bold">✗</span>
          Đã rớt
        </li>
      </ul>
      <p>Ổ khóa kèm số là số môn phải học trước, mắt xích là có môn song hành ở cột khác hoặc nằm xa. Rê chuột (điện thoại: chạm) vào một môn để thấy đó là môn nào. Giữ chuột ở chỗ trống rồi kéo để trượt sơ đồ sang trái, phải.</p>
      </div>
    </details>
    </div>
  );
}
