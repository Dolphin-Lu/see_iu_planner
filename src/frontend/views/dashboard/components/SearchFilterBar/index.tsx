'use client';

import type { ChangeEvent, ReactNode } from 'react';
import type { CourseStatusFilter } from '~/frontend/types/course';
import { Icon } from '~/frontend/components/Icon';
import { FILTER_OPTIONS } from '~/frontend/views/dashboard/constants';
import type { FilterOption } from '~/frontend/views/dashboard/constants';
import type { StatusCounts } from '~/frontend/views/dashboard/helpers';

interface SearchFilterBarProps {
  search: string;
  filter: CourseStatusFilter;
  counts: StatusCounts;
  yearTabs: ReactNode;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: CourseStatusFilter) => void;
  tickLabel: string | null;
  onTickYears: () => void;
  onResetProgress: () => void;
}

export function SearchFilterBar({
  search,
  filter,
  counts,
  yearTabs,
  onSearchChange,
  onFilterChange,
  tickLabel,
  onTickYears,
  onResetProgress,
}: SearchFilterBarProps) {
  const handleSearchInput = (event: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value);
  };

  const renderFilterButton = (option: FilterOption) => {
    const isActive = option.value === filter;
    const stateClass = isActive ? 'bg-primary text-on-primary' : 'text-text hover:bg-border';
    const className = `filter-btn h-10 px-3 lg:px-4 shrink-0 inline-flex items-center gap-2 rounded-full text-sm font-semibold transition ${stateClass}`;
    return (
      <button key={option.value} type="button" data-filter={option.value} aria-pressed={isActive} className={className} onClick={() => onFilterChange(option.value)}>
        {option.dotClass && <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${option.dotClass}`}></span>}
        {option.label}
        <span className="font-normal opacity-70">{counts[option.value]}</span>
      </button>
    );
  };

  return (
    <section className="md:sticky md:top-14 z-20 bg-bg py-3 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-border">
        {yearTabs}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm font-semibold">
          {tickLabel && (
            <button id="checkYear1Btn" type="button" onClick={onTickYears} className="py-1 inline-flex items-center gap-1.5 text-success hover:underline">
              <Icon name="check" />
              {tickLabel}
            </button>
          )}
          <button id="resetProgressBtn" type="button" onClick={onResetProgress} className="py-1 inline-flex items-center gap-1.5 text-danger hover:underline">
            <Icon name="cross" />
            Xóa toàn bộ trạng thái
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="relative w-full lg:w-96">
          <Icon name="search" className="w-5 h-5 absolute left-4 top-2.5 text-text-muted pointer-events-none" />
          <input
            id="searchInput"
            type="text"
            aria-label="Tìm môn"
            placeholder="Tìm theo mã hoặc tên môn"
            value={search}
            onChange={handleSearchInput}
            className="w-full h-10 pl-12 pr-4 text-sm rounded-full border border-border-strong bg-surface text-text focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 lg:gap-2" id="filterGroup">
          {FILTER_OPTIONS.map(renderFilterButton)}
        </div>
      </div>
    </section>
  );
}
