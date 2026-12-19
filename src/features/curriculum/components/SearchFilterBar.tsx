'use client';

import { useState } from 'react';
import type { ChangeEvent } from 'react';
import type { CourseStatusFilter } from '~/types/course';

interface FilterOption {
  value: CourseStatusFilter;
  label: string;
  idleClass: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  { value: 'all', label: 'Tất cả', idleClass: 'bg-surface-muted text-text-muted hover:bg-border' },
  { value: 'passed', label: 'Đã đậu', idleClass: 'bg-surface-muted text-text-muted hover:bg-success-soft hover:text-success' },
  { value: 'failed', label: 'Bị rớt', idleClass: 'bg-surface-muted text-text-muted hover:bg-danger-soft hover:text-danger' },
  { value: 'eligible', label: 'Đủ ĐK học', idleClass: 'bg-surface-muted text-text-muted hover:bg-info-soft hover:text-info' },
  { value: 'locked', label: 'Chưa đủ ĐK', idleClass: 'bg-surface-muted text-text-muted hover:bg-border' },
];

// Bản cũ: sau lần bấm lọc đầu tiên, mọi nút chưa chọn mất màu hover riêng.
const GENERIC_IDLE_CLASS = 'bg-surface-muted text-text-muted hover:bg-border';

interface SearchFilterBarProps {
  search: string;
  filter: CourseStatusFilter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: CourseStatusFilter) => void;
  onTickYear1: () => void;
  onResetProgress: () => void;
}

export function SearchFilterBar({
  search,
  filter,
  onSearchChange,
  onFilterChange,
  onTickYear1,
  onResetProgress,
}: SearchFilterBarProps) {
  const [hasPickedFilter, setHasPickedFilter] = useState(false);

  const handleSearchInput = (event: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value);
  };

  const renderFilterButton = (option: FilterOption) => {
    const isActive = option.value === filter;
    const idleClass = hasPickedFilter ? GENERIC_IDLE_CLASS : option.idleClass;
    const stateClass = isActive ? 'bg-primary text-on-primary' : idleClass;
    const className = `filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold ${stateClass}`;
    const handleClick = () => {
      setHasPickedFilter(true);
      onFilterChange(option.value);
    };
    return (
      <button key={option.value} data-filter={option.value} className={className} onClick={handleClick}>
        {option.label}
      </button>
    );
  };

  return (
    <section className="bg-surface rounded-2xl p-4 border border-border shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
        <div className="relative flex-1 max-w-md">
          <input
            id="searchInput"
            type="text"
            placeholder="Tìm theo mã môn hoặc tên môn (vd: EE088, Signals...)"
            value={search}
            onChange={handleSearchInput}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-border bg-bg text-text placeholder:text-text-muted focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <svg className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" id="filterGroup">
          {FILTER_OPTIONS.map(renderFilterButton)}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          id="checkYear1Btn"
          onClick={onTickYear1}
          className="px-3 py-2 text-xs font-semibold rounded-xl border border-success-border text-success bg-success-soft hover:bg-success-border transition"
        >
          Tick đậu Năm 1
        </button>
        <button
          id="resetProgressBtn"
          onClick={onResetProgress}
          className="px-3 py-2 text-xs font-semibold rounded-xl border border-danger-border text-danger bg-danger-soft hover:bg-danger-border transition"
        >
          Xóa toàn bộ trạng thái
        </button>
      </div>
    </section>
  );
}
