import { COURSE_CATEGORIES } from '~/shared/types/extraction';
import { CATEGORY_LABELS } from '~/frontend/constants';
import { CATEGORY_DOT_CLASS } from '~/frontend/views/diagram/constants';

export function DiagramLegend() {
  return (
    <div className="space-y-2 text-xs text-text-muted">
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
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="w-4 h-4 rounded-cell border bg-success-soft border-success-border text-success text-micro leading-none flex items-center justify-center font-bold">✓</span>
          Đã đậu
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="w-4 h-4 rounded-cell border bg-danger-soft border-danger-border text-danger text-micro leading-none flex items-center justify-center font-bold">✗</span>
          Đã rớt
        </li>
      </ul>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {COURSE_CATEGORIES.map((category) => (
          <li key={category} className="flex items-center gap-1.5">
            <span className={`w-4 h-4 rounded-cell border ${CATEGORY_DOT_CLASS[category]}`}></span>
            {CATEGORY_LABELS[category]}
          </li>
        ))}
      </ul>
      <p>Mũi tên chỉ nối tới cột kế bên; môn ở xa ghi ở dòng “Cần” trong ô. Rê chuột (điện thoại: chạm) vào một môn để xem đủ đường nối của môn đó.</p>
    </div>
  );
}
