'use client';

import { START_TAB_LABELS } from '~/frontend/views/timetable/constants';
import type { StartTab } from '~/frontend/types/diagram';

interface StartTabsProps {
  active: StartTab;
  isDisabled: boolean;
  onChange: (tab: StartTab) => void;
}

const TAB_ORDER: StartTab[] = ['paste', 'file'];
const TAB_BASE_CLASS = 'h-10 px-4 rounded-button text-sm font-semibold transition disabled:opacity-60';

export function StartTabs(props: StartTabsProps) {
  return (
    <div role="tablist" aria-label="Cách nhập dữ liệu" className="flex flex-wrap gap-2">
      {TAB_ORDER.map((tab) => {
        const isActive = props.active === tab;
        const tone = isActive ? 'bg-primary text-on-primary' : 'border border-border-strong text-text hover:bg-surface-muted';
        const handleClick = () => props.onChange(tab);
        return (
          <button key={tab} type="button" role="tab" aria-selected={isActive} disabled={props.isDisabled} onClick={handleClick} className={`${TAB_BASE_CLASS} ${tone}`}>
            {START_TAB_LABELS[tab]}
          </button>
        );
      })}
    </div>
  );
}
