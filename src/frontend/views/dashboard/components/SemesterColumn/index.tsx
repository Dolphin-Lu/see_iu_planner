import type { ReactNode } from 'react';

interface SemesterColumnProps {
  title: string;
  credits: number;
  children: ReactNode;
}

export function SemesterColumn({ title, credits, children }: SemesterColumnProps) {
  return (
    <div className="bg-surface rounded-card border border-border shadow-card overflow-hidden">
      <div className="bg-surface-muted border-b border-border px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm sm:text-base font-bold text-primary">{title}</h2>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-soft text-primary border border-primary-soft">
          {credits} tín chỉ
        </span>
      </div>
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">{children}</div>
    </div>
  );
}
