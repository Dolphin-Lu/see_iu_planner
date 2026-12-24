import type { ReactNode } from 'react';
import { splitSemesterTitle } from '~/frontend/views/dashboard/helpers';

interface SemesterColumnProps {
  anchor: string;
  title: string;
  credits: number;
  passedCredits: number;
  children: ReactNode;
}

export function SemesterColumn({ anchor, title, credits, passedCredits, children }: SemesterColumnProps) {
  const heading = splitSemesterTitle(title);
  const isDone = credits > 0 && passedCredits === credits;
  const creditClass = isDone ? 'text-success font-semibold' : 'text-text-muted';
  return (
    <div id={anchor} className="scroll-mt-48 min-w-0">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-lg font-bold text-text">
          {heading.main} <span className="text-xs font-normal text-text-muted">{heading.sub}</span>
        </h2>
        <p className={`text-sm ${creditClass}`}>
          Đậu {passedCredits}/{credits} tín chỉ
        </p>
      </div>
      <ul className="rounded-card border border-border bg-surface divide-y divide-border">{children}</ul>
    </div>
  );
}
