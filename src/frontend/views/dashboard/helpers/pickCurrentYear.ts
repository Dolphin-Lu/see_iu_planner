import type { YearTab } from './buildYearTabs';

// Năm đang học: năm đầu tiên còn tín chỉ chưa đậu.
export function pickCurrentYear(tabs: YearTab[]): number {
  const unfinished = tabs.find((tab) => tab.passedCredits < tab.credits);
  const last = tabs[tabs.length - 1];
  return (unfinished ?? last).year;
}
