'use client';

import { useState } from 'react';
import { parseCodeList } from '~/frontend/utils';

interface CodeListInputProps {
  label: string;
  initialCodes: string[];
  onChange: (codes: string[]) => void;
}

// Giu chuoi dang go rieng (de go dau phay khong bi mat), chi day mang ma len khi doi.
export function CodeListInput({ label, initialCodes, onChange }: CodeListInputProps) {
  const [text, setText] = useState(initialCodes.join(', '));

  const handleChange = (value: string) => {
    setText(value);
    const codes = parseCodeList(value);
    onChange(codes);
  };

  return (
    <input
      type="text"
      aria-label={label}
      value={text}
      onChange={(event) => handleChange(event.target.value)}
      className="h-10 w-full rounded-button border border-border bg-surface px-2 text-sm text-text"
    />
  );
}
