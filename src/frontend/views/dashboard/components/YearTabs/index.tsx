import type { YearTab } from '~/frontend/views/dashboard/helpers';
import type { YearChoice } from '~/frontend/views/dashboard/hooks/useYearTabs';

interface YearTabsProps {
  tabs: YearTab[];
  active: YearChoice;
  onChange: (year: YearChoice) => void;
}

export function YearTabs({ tabs, active, onChange }: YearTabsProps) {
  const renderTab = (value: YearChoice, label: string, detail: string) => {
    const isActive = value === active;
    const stateClass = isActive ? 'border-accent text-text' : 'border-transparent text-text-muted hover:text-text hover:border-border-strong';
    return (
      <button key={value} type="button" data-year={value} aria-pressed={isActive} onClick={() => onChange(value)} className={`shrink-0 h-12 px-2 sm:px-3 border-b-4 text-left transition ${stateClass}`}>
        <span className="block text-sm sm:text-base font-bold leading-5">{label}</span>
        <span className="block text-label">{detail}</span>
      </button>
    );
  };

  return (
    <div role="group" aria-label="Chọn năm học" className="flex flex-wrap gap-1 sm:gap-3">
      {tabs.map((tab) => renderTab(tab.year, `Năm ${tab.year}`, `${tab.passedCredits}/${tab.credits} TC`))}
      {renderTab('all', 'Tất cả', 'cả lộ trình')}
    </div>
  );
}
