'use client';

import type { ChangeEvent } from 'react';
import type { Course } from '~/frontend/types/course';

interface ElectiveSelectProps {
  slotCode: string;
  isGeneral: boolean;
  pool: Course[];
  selectedCode: string;
  onChange: (slotCode: string, selectedCode: string) => void;
}

export function ElectiveSelect({ slotCode, isGeneral, pool, selectedCode, onChange }: ElectiveSelectProps) {
  const placeholderKind = isGeneral ? 'General Elective' : 'Tự chọn chuyên ngành';

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    onChange(slotCode, value);
  };

  return (
    <div className="mt-2.5">
      <select
        data-slot={slotCode}
        value={selectedCode}
        onChange={handleChange}
        className="elective-select w-full text-xs rounded-button border border-primary-soft bg-primary-soft text-primary font-medium px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer"
      >
        <option value="">-- Chọn môn {placeholderKind} --</option>
        {pool.map((item) => (
          <option key={item.code} value={item.code}>
            {item.code} – {item.name} ({item.credits} TC)
          </option>
        ))}
      </select>
    </div>
  );
}
