import type { SelectOption } from '~/frontend/types/diagram';
import type { IconName } from '~/frontend/constants';
import { Icon } from '~/frontend/components/Icon';
import { splitOptionLabel } from '~/frontend/views/diagram/helpers';

interface OptionTilesProps {
  name: string;
  legend: string;
  value: string;
  options: SelectOption[];
  icons?: Record<string, IconName>;
  onChange: (value: string) => void;
}

const TILE_CLASS =
  'h-full flex items-center gap-3 border-2 border-border bg-surface text-text transition peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary hover:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-accent';

// Nhóm chọn một: thấy hết lựa chọn ngay, không phải mở danh sách.
export function OptionTiles({ name, legend, value, options, icons, onChange }: OptionTilesProps) {
  const hasIcons = icons !== undefined;
  const listClass = hasIcons ? 'grid gap-3 sm:grid-cols-3' : 'flex flex-wrap gap-2';
  const shapeClass = hasIcons ? 'rounded-card p-4' : 'rounded-full px-4 py-2 min-h-10';

  return (
    <fieldset>
      <legend className="mb-2 text-base font-bold text-text">{legend}</legend>
      <div className={listClass}>
        {options.map((option) => {
          const label = splitOptionLabel(option.label);
          return (
            <label key={option.value} className="cursor-pointer">
              <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} className="peer sr-only" />
              <span className={`${TILE_CLASS} ${shapeClass}`}>
                {hasIcons && <Icon name={icons[option.value] ?? 'book'} className="w-8 h-8" />}
                <span>
                  <span className="block text-sm font-semibold">{label.main}</span>
                  {label.sub && <span className="block text-xs opacity-70">{label.sub}</span>}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
